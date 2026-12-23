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

  global.PYQScoreAPI = {
    client,
    SUPABASE_URL,
    formatGradeLabel,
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
    fetchUserAttempts
  };
})(window);
