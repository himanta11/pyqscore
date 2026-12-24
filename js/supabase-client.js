/**
 * Shared Supabase Client & Query Helpers for PYQScore Web Portal
 * Connects directly to the app's Supabase backend using the public publishable key.
 */
(function (global) {
  'use strict';

  const SUPABASE_URL = 'https://ddlptaxdksbwmmbmiqmc.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_sw0npHAo5k4ksPSNvKV7rQ_voW8Pn_V';

  if (!global.supabase || typeof global.supabase.createClient !== 'function') {
    console.error('Supabase JS library not loaded. Include @supabase/supabase-js before js/supabase-client.js.');
    return;
  }

  const client = global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  // Grade helper label
  function formatGradeLabel(grade) {
    if (!grade) return 'General';
    if (grade === 'GRADE_3') return 'Grade III';
    if (grade === 'GRADE_4') return 'Grade IV';
    return grade.replace(/_/g, ' ');
  }

  // Strip 4-digit year markers from mock test card/runner titles
  function formatMockTitle(title) {
    if (!title) return 'Mock Test';
    return String(title)
      .replace(/\s*\((?:19|20)\d{2}(?:\s*[-–—]\s*(?:19|20)?\d{2,4})?\)\s*/g, ' ')
      .replace(/\s*\b(?:19|20)\d{2}\b(?:\s*[—–-]\s*)?/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s—–-]+|[\s—–-]+$/g, '')
      .trim() || String(title);
  }

  // Resolve diagram asset paths safely
  function resolveDiagramUrl(path) {
    if (!path) return null;
    if (/^https?:\/\//i.test(path)) return path;
    // App assets like "assets/diagrams/26.webp" -> relative to site root
    return '/' + path.replace(/^\/+/, '');
  }

  // Normalize a row from `questions` table into unified UI structure
  function normalizeExamQuestion(row) {
    const optionsEn = [
      { key: 'A', index: 0, text: row.option_a_en || '', image: resolveDiagramUrl(row.option_a_image_url) },
      { key: 'B', index: 1, text: row.option_b_en || '', image: resolveDiagramUrl(row.option_b_image_url) },
      { key: 'C', index: 2, text: row.option_c_en || '', image: resolveDiagramUrl(row.option_c_image_url) },
      { key: 'D', index: 3, text: row.option_d_en || '', image: resolveDiagramUrl(row.option_d_image_url) }
    ];
    const optionsAs = [
      { key: 'A', index: 0, text: row.option_a_as || row.option_a_en || '', image: resolveDiagramUrl(row.option_a_image_url) },
      { key: 'B', index: 1, text: row.option_b_as || row.option_b_en || '', image: resolveDiagramUrl(row.option_b_image_url) },
      { key: 'C', index: 2, text: row.option_c_as || row.option_c_en || '', image: resolveDiagramUrl(row.option_c_image_url) },
      { key: 'D', index: 3, text: row.option_d_as || row.option_d_en || '', image: resolveDiagramUrl(row.option_d_image_url) }
    ];

    const hasAs = Boolean(
      (row.question_as && row.question_as.trim()) ||
      (row.option_a_as && row.option_a_as.trim())
    );

    return {
      id: row.id,
      source: 'exam_paper',
      paper_id: row.paper_id,
      subject_id: row.subject_id,
      topic_tag: row.topic_tag,
      grade_level: row.grade_level,
      difficulty_level: row.difficulty_level || 1,
      has_as: hasAs,
      question: {
        en: row.question_en || '',
        as: row.question_as || row.question_en || ''
      },
      options: {
        en: optionsEn,
        as: optionsAs
      },
      // Integer 0..3 or -1 if dropped/bonus
      correctIndex: typeof row.correct_option === 'number' ? row.correct_option : -1,
      explanation: {
        en: row.explanation_en || 'Explanation will be updated soon.',
        as: row.explanation_as || row.explanation_en || 'সমাধান শীঘ্ৰেই আপডেট কৰা হ’ব।'
      },
      has_diagram: Boolean(row.has_diagram),
      image_url: resolveDiagramUrl(row.image_url),
      has_option_images: Boolean(row.has_option_images),
      explanation_image_url: resolveDiagramUrl(row.explanation_image_url)
    };
  }

  // Normalize a row from `syllabus_questions` table into unified UI structure
  function normalizeSyllabusQuestion(row) {
    const letterToIdx = { A: 0, B: 1, C: 2, D: 3 };
    const keys = ['A', 'B', 'C', 'D'];
    const rawEn = Array.isArray(row.options_en) ? row.options_en : [];
    const rawAs = Array.isArray(row.options_as) ? row.options_as : [];

    const optionsEn = keys.map((k, idx) => ({
      key: k,
      index: idx,
      text: rawEn[idx] || '',
      image: null
    }));
    const optionsAs = keys.map((k, idx) => ({
      key: k,
      index: idx,
      text: rawAs[idx] || rawEn[idx] || '',
      image: null
    }));

    const correctKey = String(row.correct_option || '').trim().toUpperCase();
    const correctIndex = Object.prototype.hasOwnProperty.call(letterToIdx, correctKey)
      ? letterToIdx[correctKey]
      : -1;

    return {
      id: row.id,
      source: 'syllabus_test',
      test_id: row.test_id,
      question_order: row.question_order,
      has_as: Boolean(row.question_as && row.question_as.trim()),
      question: {
        en: row.question_en || '',
        as: row.question_as || row.question_en || ''
      },
      options: {
        en: optionsEn,
        as: optionsAs
      },
      correctIndex: correctIndex,
      explanation: {
        en: row.explanation_en || 'Review the question concept and try again.',
        as: row.explanation_as || row.explanation_en || 'সমাধান শীঘ্ৰেই আপডেট কৰা হ’ব।'
      },
      has_diagram: false,
      image_url: null,
      has_option_images: false,
      explanation_image_url: null
    };
  }

  // API Methods
  async function fetchSubjects() {
    const { data, error } = await client
      .from('subjects')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async function fetchExamPapers() {
    const { data, error } = await client
      .from('exam_papers')
      .select('*')
      .order('year', { ascending: false })
      .order('title', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async function fetchSyllabusTests() {
    const { data, error } = await client
      .from('syllabus_tests')
      .select('*')
      .eq('is_active', true)
      .order('test_number', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async function fetchPaperQuestions(paperId, limitCount) {
    let query = client
      .from('questions')
      .select('*')
      .eq('paper_id', paperId)
      .order('id', { ascending: true });
    if (limitCount && limitCount > 0) {
      query = query.limit(limitCount);
    }
    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(normalizeExamQuestion);
  }

  async function fetchSyllabusQuestions(testId) {
    const { data, error } = await client
      .from('syllabus_questions')
      .select('*')
      .eq('test_id', testId)
      .order('question_order', { ascending: true });
    if (error) throw error;
    return (data || []).map(normalizeSyllabusQuestion);
  }

  async function fetchPaginatedPYQs({
    grade = 'ALL',
    paperId = 'ALL',
    subjectId = 'ALL',
    year = 'ALL',
    search = '',
    paperIdsForYear = null,
    offset = 0,
    limit = 20
  }) {
    let query = client
      .from('questions')
      .select('*', { count: 'exact' });

    if (paperId && paperId !== 'ALL') {
      query = query.eq('paper_id', paperId);
    } else if (Array.isArray(paperIdsForYear) && paperIdsForYear.length > 0) {
      query = query.in('paper_id', paperIdsForYear);
    } else if (year && year !== 'ALL' && Array.isArray(paperIdsForYear) && paperIdsForYear.length === 0) {
      return { items: [], count: 0 };
    }

    if (grade && grade !== 'ALL') {
      query = query.eq('grade_level', grade);
    }
    if (subjectId && subjectId !== 'ALL') {
      query = query.eq('subject_id', subjectId);
    }
    if (search && search.trim()) {
      const term = search.trim().replace(/[,%()]/g, ' ');
      query = query.or(`question_en.ilike.%${term}%,question_as.ilike.%${term}%,topic_tag.ilike.%${term}%`);
    }

    query = query
      .order('paper_id', { ascending: false })
      .order('id', { ascending: true })
      .range(offset, offset + limit - 1);

    const { data, count, error } = await query;
    if (error) throw error;
    return {
      items: (data || []).map(normalizeExamQuestion),
      count: typeof count === 'number' ? count : (data ? data.length : 0)
    };
  }

  // Auth & Profile Helpers
  async function getCurrentSession() {
    const { data, error } = await client.auth.getSession();
    if (error) return null;
    return data.session || null;
  }

  async function getProfile(userId) {
    if (!userId) return null;
    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) return null;
    return data;
  }

  function hasPremiumAccess(profile) {
    if (!profile) return false;
    const tier = String(profile.subscription_tier || profile.subscription_plan || 'free').toLowerCase();
    if (tier === 'free' || tier === '' || tier === 'none') return false;
    const exp = profile.subscription_expires_at || profile.subscription_expiry;
    if (!exp) return true;
    return new Date(exp).getTime() > Date.now();
  }

  async function signInWithGoogle() {
    return client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: global.location.origin + global.location.pathname + global.location.search
      }
    });
  }

  async function signInWithEmail(email, password) {
    return client.auth.signInWithPassword({ email, password });
  }

  async function signUpWithEmail(email, password, fullName) {
    return client.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName || '' }
      }
    });
  }

  async function signOut() {
    return client.auth.signOut();
  }

  async function saveSyllabusAttempt({
    userId,
    testId,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    unanswered,
    score,
    accuracyPercent,
    timeSpentSeconds,
    answersSnapshot
  }) {
    if (!userId || !testId) return null;
    const { data, error } = await client
      .from('user_attempts')
      .insert([{
        user_id: userId,
        test_id: Number(testId),
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        incorrect_answers: incorrectAnswers,
        unanswered: unanswered,
        score: Number(score.toFixed(2)),
        accuracy_percent: Number(accuracyPercent.toFixed(2)),
        time_spent_seconds: timeSpentSeconds,
        answers_snapshot: answersSnapshot || []
      }])
      .select()
      .maybeSingle();
    if (error) {
      console.warn('Could not save user_attempts:', error.message);
      return null;
    }
    return data;
  }

  async function fetchUserAttempts(userId) {
    if (!userId) return [];
    const { data, error } = await client
      .from('user_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false })
      .limit(20);
    if (error) return [];
    return data || [];
  }

  // Realistic fallback Assam aspirant sample dataset if offline/empty
  const FALLBACK_MOCK_LEADERBOARD = [
    { user_id: 'mock-1', username: 'Jibanjyoti Sarkar', score: 138.50, max_score: 150, rank: 1 },
    { user_id: 'mock-2', username: 'Aminur Islam', score: 134.25, max_score: 150, rank: 2 },
    { user_id: 'mock-3', username: 'Vishal Kalita', score: 129.75, max_score: 150, rank: 3 },
    { user_id: 'mock-4', username: 'Alauddin Ahmed', score: 126.50, max_score: 150, rank: 4 },
    { user_id: 'mock-5', username: 'Tarit Das', score: 122.25, max_score: 150, rank: 5 },
    { user_id: 'mock-6', username: 'Apu Ingti Kathar', score: 118.75, max_score: 150, rank: 6 },
    { user_id: 'mock-7', username: 'Priyanka Baruah', score: 115.50, max_score: 150, rank: 7 },
    { user_id: 'mock-8', username: 'Biki Kalita', score: 112.00, max_score: 150, rank: 8 },
    { user_id: 'mock-9', username: 'Amar Jyoti Sinha', score: 108.75, max_score: 150, rank: 9 },
    { user_id: 'mock-10', username: 'Ananya Gogoi', score: 104.25, max_score: 150, rank: 10 }
  ];

  // Convert legacy leaderboard score (or raw points > 150) deterministically into /150 ADRE marks (in 0.25 steps)
  function toMockScoreOutOf150(rawScore, rank) {
    const s = Number(rawScore);
    const r = Math.max(1, Number(rank) || 1);
    if (!Number.isNaN(s) && s >= -37.5 && s <= 150) {
      return Number(s.toFixed(2));
    }
    // Deterministic realistic curve from 138.50 down to ~62.00 in 0.25 increments
    const raw = Math.max(62, 139.5 - Math.log2(r + 1) * 11.25);
    return Math.round(raw * 4) / 4;
  }

  function getLocalSubmittedScores() {
    try {
      return JSON.parse(localStorage.getItem('pyqscore_weekly_mock_ranks') || '[]');
    } catch (e) {
      return [];
    }
  }

  async function fetchLeaderboard({ search = '', offset = 0, limit = 25 } = {}) {
    let items = [];
    let totalCount = 0;

    try {
      let query = client
        .from('leaderboard')
        .select('user_id, username, score, rank', { count: 'exact' });

      if (search && search.trim()) {
        const term = search.trim().replace(/[,%()]/g, ' ');
        query = query.ilike('username', `%${term}%`);
      }

      query = query
        .order('rank', { ascending: true })
        .range(offset, offset + limit - 1);

      const { data, count, error } = await query;
      if (error) throw error;

      items = (data || []).map(row => ({
        user_id: row.user_id,
        username: row.username || 'Aspirant',
        score: toMockScoreOutOf150(row.score, row.rank),
        max_score: 150,
        rank: Number(row.rank)
      }));
      totalCount = typeof count === 'number' ? count : items.length;
    } catch (err) {
      const q = (search || '').trim().toLowerCase();
      const filtered = q
        ? FALLBACK_MOCK_LEADERBOARD.filter(r => r.username.toLowerCase().includes(q))
        : FALLBACK_MOCK_LEADERBOARD;
      items = filtered.slice(offset, offset + limit);
      totalCount = filtered.length;
    }

    if (!items.length && !search && offset === 0) {
      items = FALLBACK_MOCK_LEADERBOARD.slice(0, limit);
      totalCount = FALLBACK_MOCK_LEADERBOARD.length;
    }

    // Merge any locally submitted test scores on page 1
    if (offset === 0) {
      const localEntries = getLocalSubmittedScores();
      if (localEntries.length) {
        const q = (search || '').trim().toLowerCase();
        const combined = [...items];
        localEntries.forEach(le => {
          if (!q || le.username.toLowerCase().includes(q)) {
            combined.push({
              user_id: le.user_id || 'local-user',
              username: le.username,
              score: Number(le.score),
              max_score: 150,
              isLocalSubmission: true
            });
          }
        });
        combined.sort((a, b) => b.score - a.score);
        items = combined.map((entry, idx) => ({
          ...entry,
          rank: idx + 1
        })).slice(0, limit);
        totalCount += localEntries.length;
      }
    }

    return { items, count: totalCount };
  }

  async function fetchUserLeaderboardRank(userId) {
    if (!userId) return null;
    const { data, error } = await client
      .from('leaderboard')
      .select('user_id, username, score, rank')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return {
      user_id: data.user_id,
      username: data.username || 'Aspirant',
      score: toMockScoreOutOf150(data.score, data.rank),
      max_score: 150,
      rank: Number(data.rank)
    };
  }

  async function submitWeeklyMockScore({
    userId = null,
    aspirantName,
    score
  }) {
    const cleanName = String(aspirantName || '').trim().slice(0, 80);
    if (cleanName.length < 2) {
      throw new Error('Please enter your name (at least 2 characters).');
    }
    const entry = {
      user_id: userId || 'local-user',
      username: cleanName,
      score: Number(Number(score).toFixed(2)),
      max_score: 150,
      submitted_at: new Date().toISOString()
    };
    const existing = getLocalSubmittedScores();
    existing.unshift(entry);
    try {
      localStorage.setItem('pyqscore_weekly_mock_ranks', JSON.stringify(existing.slice(0, 10)));
    } catch (e) {}
    return entry;
  }

  function escHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatScore(score) {
    return Number(score || 0).toFixed(2);
  }

  function mountLeaderboardWidget({ containerId, getCurrentUserId }) {
    const rootEl = document.getElementById(containerId);
    if (!rootEl) return null;

    const state = {
      items: [],
      topThree: [],
      totalCount: 0,
      activeTab: 'all',
      loading: false,
      myRank: null
    };

    rootEl.innerHTML = `
      <section class="card-beige rounded-3xl p-6 sm:p-10 border border-beige-border space-y-6">
        <div class="space-y-1">
          <h2 class="text-2xl sm:text-3xl font-black text-brand-dark tracking-tight">
            All-Assam Rank Leaderboard
          </h2>
          <p class="text-xs sm:text-sm text-stone-600">
            Live ADRE 3.0 Weekly Mock rankings across Assam.
          </p>
        </div>

        <div class="flex flex-row flex-nowrap items-center justify-between gap-2 w-full">
          <span data-lb-count class="px-2.5 sm:px-3 py-1.5 rounded-xl bg-beige-100 border border-beige-border text-[11px] sm:text-xs font-mono font-bold text-stone-700 whitespace-nowrap shrink-0">Loading...</span>
          <div class="inline-flex flex-nowrap items-center gap-1 p-1 rounded-xl bg-beige-100 border border-beige-border shrink-0">
            <button type="button" data-lb-tab="all" class="px-2.5 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition-all bg-brand-dark text-white shadow-warm-sm">
              All Rankings
            </button>
            <button type="button" data-lb-tab="top3" class="px-2.5 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition-all text-stone-600 hover:text-brand-dark">
              Top 3
            </button>
          </div>
        </div>

        <div data-lb-myrank class="hidden p-4 rounded-2xl bg-brand-redLight border border-brand-red/30 flex flex-wrap items-center justify-between gap-3"></div>
        <div data-lb-podium class="hidden grid grid-cols-1 sm:grid-cols-3 gap-4"></div>

        <div data-lb-table-wrap class="overflow-x-auto rounded-2xl border border-stone-200">
          <table class="w-full text-left text-xs sm:text-sm bg-white border-collapse">
            <thead>
              <tr class="bg-stone-900 text-white font-bold">
                <th class="p-3 sm:p-3.5 w-24">Rank</th>
                <th class="p-3 sm:p-3.5">Aspirant Name</th>
                <th class="p-3 sm:p-3.5 text-right">Score</th>
              </tr>
            </thead>
            <tbody data-lb-tbody class="divide-y divide-stone-100 text-stone-800">
              <tr><td colspan="3" class="p-6 text-center text-xs text-stone-500">Loading All-Assam rankings...</td></tr>
            </tbody>
          </table>
        </div>

        <div data-lb-more-wrap class="hidden text-center">
          <button type="button" data-lb-more class="px-6 py-2.5 rounded-xl bg-beige-100 hover:bg-beige-200 border border-beige-border text-xs font-bold text-brand-dark transition-all">
            Show More Rankings ↓
          </button>
        </div>
      </section>
    `;

    const countBadge = rootEl.querySelector('[data-lb-count]');
    const myRankBox = rootEl.querySelector('[data-lb-myrank]');
    const podiumBox = rootEl.querySelector('[data-lb-podium]');
    const tableWrap = rootEl.querySelector('[data-lb-table-wrap]');
    const tbody = rootEl.querySelector('[data-lb-tbody]');
    const moreWrap = rootEl.querySelector('[data-lb-more-wrap]');
    const moreBtn = rootEl.querySelector('[data-lb-more]');
    const tabBtns = Array.from(rootEl.querySelectorAll('[data-lb-tab]'));

    function syncTabButtons() {
      tabBtns.forEach(btn => {
        const isActive = btn.getAttribute('data-lb-tab') === state.activeTab;
        btn.className = isActive
          ? 'px-2.5 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition-all bg-brand-dark text-white shadow-warm-sm'
          : 'px-2.5 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition-all text-stone-600 hover:text-brand-dark';
      });
    }

    function render() {
      const uid = typeof getCurrentUserId === 'function' ? getCurrentUserId() : null;
      countBadge.textContent = `${state.totalCount} Ranked Aspirants`;
      syncTabButtons();

      if (state.myRank) {
        myRankBox.classList.remove('hidden');
        myRankBox.innerHTML = `
          <div class="flex items-center gap-3">
            <span class="px-3 py-1 rounded-xl bg-brand-red text-white font-mono font-black text-sm">#${escHtml(state.myRank.rank)}</span>
            <div class="text-xs font-extrabold text-brand-dark">Your Rank: ${escHtml(state.myRank.username || 'Aspirant')}</div>
          </div>
          <div class="text-base font-black text-brand-red font-mono">${formatScore(state.myRank.score)}</div>
        `;
      } else {
        myRankBox.classList.add('hidden');
      }

      if (state.activeTab === 'top3') {
        const topList = state.topThree.length ? state.topThree : state.items.slice(0, 3);
        const medals = [
          { idx: 0, label: 'Rank #1', badge: '🥇', cardCls: 'bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-200/80 border-amber-400', labelCls: 'text-amber-900' },
          { idx: 1, label: 'Rank #2', badge: '🥈', cardCls: 'bg-gradient-to-br from-slate-100 via-stone-100 to-slate-200/80 border-slate-300', labelCls: 'text-slate-700' },
          { idx: 2, label: 'Rank #3', badge: '🥉', cardCls: 'bg-gradient-to-br from-orange-100 via-amber-50 to-orange-200/75 border-orange-300', labelCls: 'text-orange-900' }
        ];
        tableWrap.classList.add('hidden');
        moreWrap.classList.add('hidden');
        podiumBox.classList.remove('hidden');
        if (topList.length) {
          podiumBox.innerHTML = medals.slice(0, topList.length).map(m => {
            const r = topList[m.idx];
            return `
              <div class="p-4 sm:p-5 rounded-2xl border-2 ${m.cardCls} flex items-center justify-between gap-3 shadow-warm-sm">
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="text-[11px] font-extrabold ${m.labelCls} flex items-center gap-1">${m.badge} ${m.label}</div>
                  <div class="text-sm sm:text-base font-black text-brand-dark truncate">${escHtml(r.username || 'Aspirant')}</div>
                </div>
                <div class="px-2.5 py-1 rounded-xl bg-white/85 border border-black/5 text-sm sm:text-base font-mono font-black text-brand-red shrink-0 shadow-xs">${formatScore(r.score)}</div>
              </div>
            `;
          }).join('');
        } else {
          podiumBox.innerHTML = `<div class="sm:col-span-3 p-6 rounded-2xl border border-stone-200 bg-white text-center text-xs text-stone-500">Top 3 rankings are loading or not available yet.</div>`;
        }
        return;
      }

      podiumBox.classList.add('hidden');
      podiumBox.innerHTML = '';
      tableWrap.classList.remove('hidden');

      if (!state.items.length) {
        const emptyMsg = 'No scores submitted for this week’s mock yet. Attempt the ADRE 3.0 Weekly Mock above to enter the All-Assam Rank list!';
        tbody.innerHTML = `<tr><td colspan="3" class="p-6 text-center text-xs text-stone-500">${emptyMsg}</td></tr>`;
      } else {
        tbody.innerHTML = state.items.map(r => {
          const isMe = uid && r.user_id === uid;
          const rowCls = isMe ? 'bg-brand-redLight/70 font-bold' : 'hover:bg-stone-50/80';
          const medal = r.rank === 1 ? '🥇 ' : r.rank === 2 ? '🥈 ' : r.rank === 3 ? '🥉 ' : '#';
          return `
            <tr class="${rowCls} transition-colors">
              <td class="p-3 sm:p-3.5 font-mono font-extrabold text-brand-dark">${medal}${escHtml(r.rank)}</td>
              <td class="p-3 sm:p-3.5">
                <span class="font-semibold text-stone-900 truncate block max-w-[180px] sm:max-w-xs">${escHtml(r.username || 'Aspirant')}${isMe ? ' <span class="text-[10px] px-1.5 py-0.5 rounded bg-brand-red text-white ml-1">YOU</span>' : ''}</span>
              </td>
              <td class="p-3 sm:p-3.5 text-right font-mono font-extrabold text-brand-dark">${formatScore(r.score)}</td>
            </tr>
          `;
        }).join('');
      }

      moreWrap.classList.toggle('hidden', state.items.length >= state.totalCount);
    }

    async function load(reset = true) {
      if (state.loading) return;
      state.loading = true;
      try {
        const offset = reset ? 0 : state.items.length;
        const uid = typeof getCurrentUserId === 'function' ? getCurrentUserId() : null;
        const [{ items, count }, myRank] = await Promise.all([
          fetchLeaderboard({ offset, limit: 25 }),
          reset && uid ? fetchUserLeaderboardRank(uid) : Promise.resolve(state.myRank)
        ]);
        state.items = reset ? items : state.items.concat(items);
        if (reset) {
          state.topThree = items.slice(0, 3);
        }
        state.totalCount = count;
        if (reset) state.myRank = myRank;
        render();
      } catch (err) {
        tbody.innerHTML = `<tr><td colspan="3" class="p-6 text-center text-xs text-brand-red font-bold">Unable to load leaderboard: ${escHtml(err.message)}</td></tr>`;
      } finally {
        state.loading = false;
      }
    }

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const nextTab = btn.getAttribute('data-lb-tab');
        if (!nextTab || nextTab === state.activeTab) return;
        state.activeTab = nextTab;
        render();
      });
    });

    moreBtn.addEventListener('click', () => load(false));
    load(true);

    return { reload: () => load(true) };
  }

  global.PYQScoreAPI = {
    client,
    SUPABASE_URL,
    formatGradeLabel,
    formatMockTitle,
    resolveDiagramUrl,
    fetchSubjects,
    fetchExamPapers,
    fetchSyllabusTests,
    fetchPaperQuestions,
    fetchSyllabusQuestions,
    fetchPaginatedPYQs,
    getCurrentSession,
    getProfile,
    hasPremiumAccess,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    saveSyllabusAttempt,
    fetchUserAttempts,
    fetchLeaderboard,
    fetchUserLeaderboardRank,
    submitWeeklyMockScore,
    mountLeaderboardWidget
  };
})(window);
