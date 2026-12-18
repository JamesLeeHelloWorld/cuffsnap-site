// 统一解析 App 语言、网址参数和系统语言，所有页面共享相同规则。
(function () {
  const titles = {"zh": {"index": "血压随手拍", "privacy": "隐私政策", "terms": "使用条款与订阅协议", "support": "技术支持", "language": "语言"}, "zh-Hant": {"index": "血壓隨手拍", "privacy": "隱私權政策", "terms": "使用條款與訂閱協議", "support": "技術支援", "language": "語言"}, "en": {"index": "CuffSnap", "privacy": "Privacy Policy", "terms": "Terms of Use & Subscription Agreement", "support": "Support", "language": "Language"}, "es": {"index": "CuffSnap", "privacy": "Política de privacidad", "terms": "Condiciones de uso y suscripción", "support": "Soporte", "language": "Idioma"}, "ja": {"index": "CuffSnap", "privacy": "プライバシーポリシー", "terms": "利用規約・サブスクリプション契約", "support": "サポート", "language": "言語"}, "de": {"index": "CuffSnap", "privacy": "Datenschutzerklärung", "terms": "Nutzungsbedingungen und Abonnementvertrag", "support": "Support", "language": "Sprache"}, "fr": {"index": "CuffSnap", "privacy": "Politique de confidentialité", "terms": "Conditions d’utilisation et d’abonnement", "support": "Assistance", "language": "Langue"}, "ko": {"index": "CuffSnap", "privacy": "개인정보 처리방침", "terms": "이용 약관 및 구독 계약", "support": "지원", "language": "언어"}, "pt-BR": {"index": "CuffSnap", "privacy": "Política de Privacidade", "terms": "Termos de Uso e Contrato de Assinatura", "support": "Suporte", "language": "Idioma"}};
  function normalize(value) {
    const code = String(value || '').toLowerCase().replace(/_/g, '-');
    if (code.startsWith('zh')) return /hant|-(tw|hk|mo)/.test(code) ? 'zh-Hant' : 'zh';
    if (code.startsWith('pt')) return 'pt-BR';
    const base = code.split('-')[0];
    return Object.hasOwn(titles, base) ? base : null;
  }
  function resolveLanguage() {
    const query = normalize(new URLSearchParams(location.search).get('lang'));
    if (query) return query;
    try { const saved = normalize(localStorage.getItem('cuffsnap_lang')); if (saved) return saved; } catch (_) {}
    return normalize(navigator.language) || 'en';
  }
  window.setSiteLang = function (value, persist = true) {
    const lang = normalize(value) || 'en';
    document.documentElement.dataset.activeLang = lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
    const page = location.pathname.split('/').pop()?.replace('.html', '') || 'index';
    document.title = titles[lang][page] || titles[lang].index;
    const switcher = document.querySelector('.lang-switcher');
    if (switcher) switcher.setAttribute('aria-label', titles[lang].language);
    document.querySelectorAll('.lang-btn').forEach(button => {
      const active = button.dataset.setLang === lang;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('a[href]').forEach(link => {
      const url = new URL(link.getAttribute('href'), location.href);
      if (url.origin === location.origin && /(?:index|privacy|terms|support)\.html$/.test(url.pathname)) {
        url.searchParams.set('lang', lang);
        link.href = url.href;
      }
    });
    if (persist) {
      try { localStorage.setItem('cuffsnap_lang', lang); } catch (_) {}
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
  };
  window.setSiteLang(resolveLanguage(), false);
})();
