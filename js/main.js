/**
 * 宠医有道·云境 - 演示官网主交互脚本
 * 功能：滚动动画、导航、轮播、图表、双语切换、暗黑模式等
 */

(function() {
  'use strict';

  // ==========================================
  // 1. 滚动渐显动画 (Intersection Observer)
  // ==========================================
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.scroll-reveal').forEach(el => revealObserver.observe(el));

  // ==========================================
  // 2. 导航栏滚动效果 + 回到顶部
  // ==========================================
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    if (window.scrollY > 500) {
      backToTop.classList.remove('opacity-0', 'pointer-events-none');
    } else {
      backToTop.classList.add('opacity-0', 'pointer-events-none');
    }
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ==========================================
  // 3. 移动端菜单切换
  // ==========================================
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  // 点击菜单项后关闭
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
  });

  // ==========================================
  // 4. 样机轮播
  // ==========================================
  const slides = document.querySelectorAll('.mockup-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  let currentSlide = 0;

  function showSlide(index) {
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    dots.forEach((d, i) => {
      d.classList.toggle('bg-primary', i === index);
      d.classList.toggle('bg-primary/30', i !== index);
    });
    currentSlide = index;
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => showSlide(i));
  });

  setInterval(() => {
    showSlide((currentSlide + 1) % slides.length);
  }, 4000);

  // ==========================================
  // 5. 数字计数器动画
  // ==========================================
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counters = entry.target.querySelectorAll('.counter');
        counters.forEach(counter => {
          const target = parseFloat(counter.dataset.target);
          const isFloat = target % 1 !== 0;
          const duration = 1500;
          const startTime = performance.now();

          function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            const current = target * ease;
            counter.textContent = isFloat ? current.toFixed(1) : Math.floor(current);
            if (progress < 1) requestAnimationFrame(update);
          }
          requestAnimationFrame(update);
        });
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.counter').forEach(c => {
    counterObserver.observe(c.closest('table') || c.closest('section'));
  });

  // ==========================================
  // 6. AI辨证模拟交互
  // ==========================================
  const symptomTags = document.querySelectorAll('.symptom-tag');
  const runDiagnosisBtn = document.getElementById('runDiagnosisBtn');
  const diagnosisResult = document.getElementById('diagnosisResult');
  const selectedSymptoms = new Set();

  symptomTags.forEach(tag => {
    tag.addEventListener('click', () => {
      const symptom = tag.dataset.symptom;
      if (selectedSymptoms.has(symptom)) {
        selectedSymptoms.delete(symptom);
        tag.classList.remove('active');
      } else {
        selectedSymptoms.add(symptom);
        tag.classList.add('active');
      }
    });
  });

  const diagnosisMap = {
    'fatigue,appetite': '脾气虚弱证',
    'fatigue,coat': '气血不足证',
    'appetite,sleep': '心脾两虚证',
    'coat,sleep': '肝肾阴虚证',
    'fatigue': '气虚证',
    'appetite': '脾胃虚弱证',
    'coat': '血虚风燥证',
    'sleep': '心肾不交证',
  };

  const prescriptionMap = {
    '脾气虚弱证': '四君子汤加减',
    '气血不足证': '八珍汤加减',
    '心脾两虚证': '归脾汤加减',
    '肝肾阴虚证': '六味地黄丸加减',
    '气虚证': '补中益气汤加减',
    '脾胃虚弱证': '香砂六君子汤加减',
    '血虚风燥证': '当归饮子加减',
    '心肾不交证': '天王补心丹加减',
  };

  runDiagnosisBtn.addEventListener('click', () => {
    if (selectedSymptoms.size === 0) {
      alert(currentLang === 'zh' ? '请至少选择一个症状' : 'Please select at least one symptom');
      return;
    }
    const key = Array.from(selectedSymptoms).sort().join(',');
    let result = diagnosisMap[key];
    if (!result) result = '体质偏颇，建议综合调理';
    const prescription = prescriptionMap[result] || '需个体化辨证施治';

    diagnosisResult.querySelector('strong').textContent = result;
    diagnosisResult.querySelectorAll('p')[1].innerHTML = `推荐方剂：<strong>${prescription}</strong>`;
    diagnosisResult.classList.remove('hidden');
  });

  // ==========================================
  // 7. 动态健康仪表盘 (Canvas)
  // ==========================================
  const canvas = document.getElementById('healthChart');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const dataPoints = 30;
    const data = Array.from({ length: dataPoints }, () => 50 + Math.random() * 30);

    function drawChart() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // 渐变填充
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, 'rgba(88, 148, 98, 0.3)');
      gradient.addColorStop(1, 'rgba(88, 148, 98, 0.0)');

      ctx.beginPath();
      ctx.moveTo(0, h);
      data.forEach((val, i) => {
        const x = (i / (dataPoints - 1)) * w;
        const y = h - (val / 100) * h;
        ctx.lineTo(x, y);
      });
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      // 线条
      ctx.beginPath();
      data.forEach((val, i) => {
        const x = (i / (dataPoints - 1)) * w;
        const y = h - (val / 100) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#589462';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 动画更新数据
      data.shift();
      data.push(50 + Math.random() * 30);
    }

    setInterval(drawChart, 1000);
    drawChart();

    // 更新仪表盘数值
    setInterval(() => {
      const temp = (38 + Math.random()).toFixed(1);
      const heart = Math.floor(100 + Math.random() * 30);
      document.getElementById('tempValue').textContent = temp + '°C';
      document.getElementById('heartValue').textContent = heart + ' bpm';
      document.getElementById('tempBar').style.width = ((temp - 37) / 3 * 100) + '%';
      document.getElementById('heartBar').style.width = (heart / 150 * 100) + '%';
    }, 3000);
  }

  // ==========================================
  // 8. 双语切换
  // ==========================================
  const translations = {
    zh: {
      brand: '宠医有道·云境',
      nav_overview: '项目概述', nav_market: '市场机遇', nav_product: '产品功能',
      nav_tech: '技术架构', nav_business: '商业模式', nav_team: '团队',
      nav_creator: '创作者', nav_demo: '体验演示',
      hero_badge: '入围亚洲人工智能大赛重庆赛区',
      hero_title1: '宠医有道', hero_title2: '云境',
      hero_slogan: '以中医智慧，护万物生灵',
      hero_desc: '融合大语言模型与中医知识图谱的宠物中医AI诊疗平台，数字化中医四诊，覆盖猫狗+200余种异宠，首创全生命周期中医健康管理。',
      hero_cta1: '立即体验AI辨证', hero_cta2: '了解项目详情',
      hero_stat1: 'AI辨证准确率', hero_stat2: '中医知识条目', hero_stat3: '异宠种类覆盖',
      sec_overview_sub: 'Project Overview', sec_overview_title: '项目概述',
      overview_card1_title: 'AI+中医创新融合',
      overview_card1_desc: '以大语言模型为引擎，以中医知识图谱为基石，首次将传统中医"望闻问切"四诊法全面数字化，为宠物提供精准的中医体质辨识与个性化调理方案。',
      overview_card2_title: '异宠赛道先发优势',
      overview_card2_desc: '业内首个覆盖爬行类、鸟类、两栖类等200余种异宠的中医健康管理平台，填补市场空白，构建独家数据壁垒。',
      overview_card3_title: '"天人一体"文化内核',
      overview_card3_desc: '秉承中医"天人合一"哲学，不仅关注疾病治疗，更强调体质调理与预防保健，推动宠物全生命周期健康管理。',
      sec_market_sub: 'Market Opportunity', sec_market_title: '行业痛点与市场机遇',
      pain1_title: '中医资源稀缺', pain1_desc: '全国3万+宠物医院，具备中医诊疗能力的不足5%，优质中医宠物医生极度稀缺。',
      pain2_title: '用药安全堪忧', pain2_desc: '过度依赖西药与抗生素，长期副作用显著，70%宠物主人担心药物副作用。',
      pain3_title: '数据严重断层', pain3_desc: '90%的宠物健康数据未被有效数字化，临床数据碎片化严重。',
      market_data_title: '中国宠物医疗市场数据',
      th_metric: '指标', th_value: '数值', th_note: '说明',
      td_pet_market: '中国宠物行业总规模', td_pet_market_note: '2025年预估，年增速15.8%',
      td_medical: '宠物医疗细分市场', td_medical_note: '占整体宠物市场约27%',
      td_tcm: '宠物中医蓝海市场', td_tcm_note: '当前渗透率不足2%',
      td_cagr: '年复合增长率', td_cagr_note: '远超全球平均8%',
      sec_product_sub: 'Core Features', sec_product_title: '核心产品功能',
      btn_simulate: '模拟演示',
      feature1_title: 'AI智能辨证', feature1_desc: '基于大语言模型，模拟中医"望闻问切"四诊流程，智能分析宠物症状，输出体质辨识报告。',
      feature2_title: '个性化方剂推荐', feature2_desc: '自研5000+经典方剂库，根据体质辨识结果智能推荐个性化中药调理方案。',
      feature3_title: '异宠专属知识图谱', feature3_desc: '1万+标准化宠物中医知识条目，覆盖犬猫、禽类、两栖爬行类、小型哺乳异宠、中小型畜牧动物等全品类，业内少有的多门类异宠中兽医综合数据库。',
      feature4_title: '全周期健康管理', feature4_desc: '从日常保健到疾病调理，提供宠物全生命周期中医健康档案与跟踪服务。',
      sec_tech_sub: 'Technology Architecture', sec_tech_title: '四层技术架构',
      layer_app: '应用层', layer_app_title: '用户交互端',
      layer_ai: 'AI引擎层', layer_ai_title: '核心智能引擎',
      layer_data: '数据层', layer_data_title: '知识资产库',
      layer_infra: '基础设施层', layer_infra_title: '云原生底座',
      tech_barrier_title: '核心技术壁垒',
      barrier1: 'AI辨证准确率', barrier2: '平均响应时间', barrier3: '全栈自研可控',
      sec_biz_sub: 'Business Model', sec_biz_title: '商业模式与财务数据',
      biz_b_title: 'B端SaaS订阅', biz_b_desc: '面向宠物医院提供AI辅助诊疗平台',
      biz_c_title: 'C端增值服务', biz_c_desc: '面向宠物主人提供个性化健康咨询',
      biz_data_title: '行业数据服务', biz_data_desc: '为宠物药品企业提供数据分析', biz_data_price: '按需定制',
      finance_title: '核心财务指标',
      fi_margin: '毛利率', fi_ltv: 'LTV/CAC', fi_renew: '年续费率', fi_convert: '付费转化率',
      sec_adv_sub: 'Competitive Edge', sec_adv_title: '核心竞争优势',
      adv1_title: '自主中医知识图谱', adv1_desc: '1万+中医知识条目，5000+经典方剂，非公开专业数据资产。',
      adv2_title: '自研AI大模型', adv2_desc: '基于开源架构领域微调，辨证准确率92.3%，全栈自主研发可控。',
      adv3_title: '全品类异宠数据库', adv3_desc: '200+异宠种类覆盖，业内独家，形成强大数据壁垒。',
      compare_title: '差异化对比',
      th_dimension: '对比维度', th_us: '宠医有道·云境', th_hospital: '传统宠物医院', th_ai: '普通宠物AI',
      td_tcm_capability: '中医诊疗能力', td_us_tcm: '完整辨证体系', td_hospital_tcm: '不足5%具备', td_ai_tcm: '无',
      td_exotic: '异宠覆盖', td_hospital_exotic: '极少覆盖', td_ai_exotic: '仅猫狗',
      td_cost: '诊疗成本', td_us_cost: '降低50%', td_hospital_cost: '较高', td_ai_cost: '低',
      td_data: '数据资产', td_us_data: '1万+知识库', td_hospital_data: '碎片化', td_ai_data: '通用数据',
      sec_timeline_sub: 'Milestones', sec_timeline_title: '项目发展历程',
      milestone1: '项目启动，完成市场调研与团队组建，确定技术路线。',
      milestone2: '产品MVP完成，核心AI辨证功能上线，中医知识图谱构建1万+条目。',
      milestone3: '入围亚洲人工智能大赛重庆赛区，软件著作权申报中。',
      milestone4: '计划产品公测上线，拓展B端合作医院网络。',
      sec_team_sub: 'Our Team', sec_team_title: '团队介绍',
      team_algo: '算法', team_dev: '开发', team_medical: '中医医学',
      team_product: '产品运营', team_advisor: '中医顾问', team_advisor_desc: '资深专家',
      team_summary: '10人跨学科团队，覆盖算法、工程、中医医学、产品运营四大领域。团队秉持"传承创新、科技向善"理念，致力于将千年中医智慧以数字化方式服务于每一个生命。',
      sec_creator_sub: 'Creator', sec_creator_title: '创作者：黄麟',
      creator_statement: '创作者寄语',
      creator_skill_title: '专业技能',
      skill_photo: '摄影执行', skill_post: '后期制作', skill_ops: '内容运营', skill_tech: '科创创新',
      creator_intern_title: '三段企业实习经历',
      creator_project_title: '两大科创项目',
      creator_gallery_title: '摄影作品展示',
      creator_eval_title: '个人综合评价',
      sec_plan_sub: 'Roadmap', sec_plan_title: '发展规划',
      plan_short_label: '短期 · 2025-2026', plan_short_title: '产品落地',
      plan_short_1: '完成产品公测与正式发布',
      plan_short_2: '拓展10+合作宠物医院',
      plan_short_3: '获得软件著作权与相关资质',
      plan_short_4: '建立首批种子用户群体',
      plan_mid_label: '中期 · 2026-2028', plan_mid_title: '规模拓展',
      plan_mid_1: '跨物种业务拓展（异宠数据库丰富）',
      plan_mid_2: 'B端SaaS覆盖100+宠物医院',
      plan_mid_3: '实现月度盈亏平衡',
      plan_mid_4: '启动天使轮融资',
      plan_long_label: '远期 · 2028+', plan_long_title: '中医全球化',
      plan_long_1: '推动中医宠物诊疗标准制定',
      plan_long_2: '拓展海外市场（东南亚、日韩）',
      plan_long_3: '中医文化全球传播',
      plan_long_4: '构建全球宠物中医健康生态',
      sec_demo_sub: 'Interactive Demo', sec_demo_title: '综合演示专区',
      demo_ai_title: 'AI辨证模拟',
      label_pet_type: '选择宠物品类', label_symptom: '选择主要症状',
      btn_run_diagnosis: '一键生成体质报告',
      demo_dashboard_title: '动态健康仪表盘',
      dash_temp: '体温', dash_heart: '心率', dash_activity: '活动量',
      demo_video_title: '项目视频',
      video1_title: '宠医有道项目路演宣传片',
      video2_title: '中科院黑洞科普视频',
      demo_doc_title: '项目文档',
      doc1: '商业计划书', doc2: '软件源程序说明', doc3: '非职务开发声明',
      footer_slogan: '以中医智慧，护万物生灵',
      footer_copyright: ' 宠医有道·云境 项目团队',
      footer_softcopy: '软件著作权申报中',
      footer_links: '快速链接', footer_contact: '合作咨询',
      btn_send: '发送留言', btn_share: '分享',
      footer_bottom: '宠医有道·云境 — 以中医智慧，护万物生灵',
      tech_barrier_desc: '平台后台自动检索整合公开中兽医古籍、现代宠物中医临床论文、畜禽诊疗大数据、异宠养护医学资料，持续扩充知识库，支持多物种跨品类辨证查询。',
      feature5_title: '中医针灸理疗方案',
      feature5_desc: '收录猫狗及异宠通用中兽医穴位图谱，智能匹配针灸、艾灸、推拿、刮痧外治理疗方案，搭配操作禁忌与居家简易按摩教程。',
      nav_appdemo: '软件展示',
    },
    en: {
      brand: 'Pet TCM AI · Cloud Realm',
      nav_overview: 'Overview', nav_market: 'Market', nav_product: 'Product',
      nav_tech: 'Technology', nav_business: 'Business', nav_team: 'Team',
      nav_creator: 'Creator', nav_demo: 'Demo',
      hero_badge: 'Asia AI Competition Finalist',
      hero_title1: 'Pet TCM', hero_title2: 'Cloud Realm',
      hero_slogan: 'TCM Wisdom, Guarding All Lives',
      hero_desc: 'An AI-powered Traditional Chinese Medicine diagnosis platform for pets, integrating LLM and TCM knowledge graphs, covering 200+ exotic species.',
      hero_cta1: 'Try AI Diagnosis', hero_cta2: 'Learn More',
      hero_stat1: 'AI Accuracy', hero_stat2: 'TCM Entries', hero_stat3: 'Species Covered',
      sec_overview_sub: 'Project Overview', sec_overview_title: 'Overview',
      overview_card1_title: 'AI + TCM Innovation',
      overview_card1_desc: 'First-ever digitalization of TCM "Four Diagnostic Methods" for pets, powered by LLM and knowledge graphs.',
      overview_card2_title: 'Exotic Pet First-Mover',
      overview_card2_desc: 'First platform covering 200+ exotic species (reptiles, birds, amphibians) with TCM health management.',
      overview_card3_title: '"Harmony of Heaven and Man"',
      overview_card3_desc: 'Embracing TCM holistic philosophy for full-lifecycle pet health management.',
      sec_market_sub: 'Market Opportunity', sec_market_title: 'Pain Points & Opportunity',
      pain1_title: 'TCM Resource Scarcity', pain1_desc: 'Only 5% of 30,000+ pet hospitals offer TCM services.',
      pain2_title: 'Medication Safety Concerns', pain2_desc: 'Over-reliance on Western medicine; 70% owners worry about side effects.',
      pain3_title: 'Data Fragmentation', pain3_desc: '90% of pet health data remains undigitized.',
      market_data_title: 'China Pet Medical Market',
      th_metric: 'Metric', th_value: 'Value', th_note: 'Note',
      td_pet_market: 'Total Pet Market', td_pet_market_note: '2025 est., 15.8% CAGR',
      td_medical: 'Pet Medical Market', td_medical_note: '~27% of total market',
      td_tcm: 'TCM Blue Ocean', td_tcm_note: 'Current penetration <2%',
      td_cagr: 'CAGR', td_cagr_note: 'Far above global 8% avg',
      sec_product_sub: 'Core Features', sec_product_title: 'Core Features',
      btn_simulate: 'Simulate',
      feature1_title: 'AI Smart Diagnosis', feature1_desc: 'Digital TCM Four Diagnostics powered by LLM for symptom analysis.',
      feature2_title: 'Personalized Prescriptions', feature2_desc: '5,000+ classical formula library for personalized TCM remedies.',
      feature3_title: 'Exotic Pet Knowledge Graph', feature3_desc: '10,000+ TCM entries covering 200+ species — industry first.',
      feature4_title: 'Full-Cycle Health Management', feature4_desc: 'From daily wellness to disease调理, complete health tracking.',
      sec_tech_sub: 'Technology Architecture', sec_tech_title: 'Architecture',
      layer_app: 'App Layer', layer_app_title: 'User Interface',
      layer_ai: 'AI Engine', layer_ai_title: 'Core Intelligence',
      layer_data: 'Data Layer', layer_data_title: 'Knowledge Assets',
      layer_infra: 'Infra Layer', layer_infra_title: 'Cloud Native',
      tech_barrier_title: 'Core Technical Barriers',
      barrier1: 'AI Diagnosis Accuracy', barrier2: 'Avg Response Time', barrier3: 'Full Stack Self-Developed',
      sec_biz_sub: 'Business Model', sec_biz_title: 'Business & Financials',
      biz_b_title: 'B2B SaaS', biz_b_desc: 'AI platform for pet hospitals',
      biz_c_title: 'B2C Services', biz_c_desc: 'Personalized health consulting',
      biz_data_title: 'Data Services', biz_data_desc: 'Industry analytics for pharma', biz_data_price: 'Custom',
      finance_title: 'Key Financial Metrics',
      fi_margin: 'Gross Margin', fi_ltv: 'LTV/CAC', fi_renew: 'Renewal Rate', fi_convert: 'Conversion',
      sec_adv_sub: 'Competitive Edge', sec_adv_title: 'Competitive Advantages',
      adv1_title: 'Proprietary TCM Knowledge Graph', adv1_desc: '10,000+ entries, 5,000+ formulas — proprietary data assets.',
      adv2_title: 'Self-Developed AI Model', adv2_desc: '92.3% diagnosis accuracy, full-stack self-developed.',
      adv3_title: 'Full Exotic Species Database', adv3_desc: '200+ species coverage — exclusive industry data moat.',
      compare_title: 'Competitive Comparison',
      th_dimension: 'Dimension', th_us: 'Pet TCM AI', th_hospital: 'Traditional Hospital', th_ai: 'Generic Pet AI',
      td_tcm_capability: 'TCM Capability', td_us_tcm: 'Full System', td_hospital_tcm: '<5% have it', td_ai_tcm: 'None',
      td_exotic: 'Exotic Coverage', td_hospital_exotic: 'Rarely', td_ai_exotic: 'Cats/Dogs only',
      td_cost: 'Diagnosis Cost', td_us_cost: '-50%', td_hospital_cost: 'High', td_ai_cost: 'Low',
      td_data: 'Data Assets', td_us_data: '10K+ entries', td_hospital_data: 'Fragmented', td_ai_data: 'Generic',
      sec_timeline_sub: 'Milestones', sec_timeline_title: 'Milestones',
      milestone1: 'Project launched; market research and team building completed.',
      milestone2: 'MVP completed; core AI diagnosis online; 10,000+ knowledge entries.',
      milestone3: 'Asia AI Competition finalist; software copyright application in progress.',
      milestone4: 'Planned public beta; expanding B2B hospital network.',
      sec_team_sub: 'Our Team', sec_team_title: 'Team',
      team_algo: 'Algorithm', team_dev: 'Development', team_medical: 'TCM Medical',
      team_product: 'Product', team_advisor: 'Advisor', team_advisor_desc: 'Senior Expert',
      team_summary: '10-person interdisciplinary team across algorithm, engineering, TCM medicine, and product operations.',
      sec_creator_sub: 'Creator', sec_creator_title: 'Creator: Huang Lin',
      creator_statement: 'Message from Creator',
      creator_skill_title: 'Professional Skills',
      skill_photo: 'Photography', skill_post: 'Post-Production', skill_ops: 'Content Ops', skill_tech: 'Innovation',
      creator_intern_title: 'Internship Experience',
      creator_project_title: 'Innovation Projects',
      creator_gallery_title: 'Photography Gallery',
      creator_eval_title: 'Self Evaluation',
      sec_plan_sub: 'Roadmap', sec_plan_title: 'Roadmap',
      plan_short_label: 'Short · 2025-2026', plan_short_title: 'Product Launch',
      plan_short_1: 'Complete public beta and official launch',
      plan_short_2: 'Partner with 10+ pet hospitals',
      plan_short_3: 'Obtain software copyright',
      plan_short_4: 'Build seed user community',
      plan_mid_label: 'Mid · 2026-2028', plan_mid_title: 'Scale Up',
      plan_mid_1: 'Expand exotic species database',
      plan_mid_2: 'B2B SaaS in 100+ hospitals',
      plan_mid_3: 'Achieve monthly break-even',
      plan_mid_4: 'Angel round fundraising',
      plan_long_label: 'Long · 2028+', plan_long_title: 'Global TCM',
      plan_long_1: 'Establish TCM pet diagnosis standards',
      plan_long_2: 'Expand to SE Asia, Japan, Korea',
      plan_long_3: 'Global TCM cultural exchange',
      plan_long_4: 'Global pet TCM health ecosystem',
      sec_demo_sub: 'Interactive Demo', sec_demo_title: 'Demo Zone',
      demo_ai_title: 'AI Diagnosis Simulator',
      label_pet_type: 'Pet Type', label_symptom: 'Symptoms',
      btn_run_diagnosis: 'Generate Report',
      demo_dashboard_title: 'Health Dashboard',
      dash_temp: 'Temp', dash_heart: 'Heart Rate', dash_activity: 'Activity',
      demo_video_title: 'Videos',
      video1_title: 'Project Promo Video',
      video2_title: 'Black Hole Science Video',
      demo_doc_title: 'Documents',
      doc1: 'Business Plan', doc2: 'Source Code Docs', doc3: 'Non-Work Declaration',
      footer_slogan: 'TCM Wisdom, Guarding All Lives',
      footer_copyright: ' Pet TCM AI Team',
      footer_softcopy: 'Software copyright pending',
      footer_links: 'Links', footer_contact: 'Contact',
      btn_send: 'Send', btn_share: 'Share',
      footer_bottom: 'Pet TCM AI — TCM Wisdom, Guarding All Lives',
      feature5_title: 'TCM Acupuncture Therapy',
      feature5_desc: 'Covers acupoint maps for pets and exotics, with AI-matched acupuncture, moxibustion, massage, and guasha therapy plans.',
      nav_appdemo: 'App Demo',
      tech_barrier_desc: 'Auto-indexes TCM classics, veterinary papers, and exotic animal care data. Continuously expanding multi-species knowledge base.',
    }
  };

  let currentLang = 'zh';
  const langToggle = document.getElementById('langToggle');

  function applyLanguage(lang) {
    currentLang = lang;
    document.body.setAttribute('data-lang', lang);
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (translations[lang][key]) {
        el.textContent = translations[lang][key];
      }
    });
  }

  langToggle.addEventListener('click', () => {
    const newLang = currentLang === 'zh' ? 'en' : 'zh';
    applyLanguage(newLang);
  });

  // ==========================================
  // 9. 暗黑模式切换
  // ==========================================
  const themeToggle = document.getElementById('themeToggle');
  let isDark = false;

  themeToggle.addEventListener('click', () => {
    isDark = !isDark;
    document.documentElement.classList.toggle('dark', isDark);
  });

  // ==========================================
  // 10. 留言表单
  // ==========================================
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert(currentLang === 'zh' ? '感谢您的留言，我们会尽快回复！' : 'Thank you for your message! We will reply soon.');
    contactForm.reset();
  });

  // ==========================================
  // 11. 分享功能
  // ==========================================
  const shareBtn = document.getElementById('shareBtn');
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '宠医有道·云境 Pet TCM AI',
          text: '融合大语言模型与中医知识图谱的宠物中医AI诊疗平台',
          url: window.location.href
        });
      } catch (e) { /* user cancelled */ }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert(currentLang === 'zh' ? '链接已复制到剪贴板' : 'Link copied to clipboard');
    }
  });

  // ==========================================
  // 12. 平滑锚点偏移（考虑导航栏高度）
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = navbar.offsetHeight + 20;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  // ==========================================
  // 13. 模拟演示按钮点击提示
  // ==========================================
  document.querySelectorAll('.simulate-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const feature = btn.dataset.feature;
      const messages = {
        zh: { diagnosis: 'AI辨证演示：请选择下方症状并点击"一键生成体质报告"', prescription: '方剂推荐演示：请在AI辨证模拟中体验', knowledge: '知识图谱演示：已集成至AI辨证功能', health: '健康管理演示：请查看右侧健康仪表盘' },
        en: { diagnosis: 'AI Diagnosis Demo: Select symptoms below', prescription: 'Prescription Demo: Experience in AI simulation', knowledge: 'Knowledge Graph: Integrated in AI diagnosis', health: 'Health Management: See dashboard on the right' }
      };
      alert(messages[currentLang][feature] || 'Demo coming soon');
    });
  });

  // ==========================================
  // 14. 模拟演示弹窗系统
  // ==========================================
  const modalOverlay = document.getElementById('modalOverlay');
  const modalContent = document.getElementById('modalContent');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  function openModal(html) {
    modalBody.innerHTML = html;
    modalOverlay.style.display = 'flex';
    modalOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalOverlay.style.display = 'none';
    modalOverlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // 弹窗模板生成函数
  const modalTemplates = {
    // 1. 方剂推荐弹窗
    prescription() {
      const species = [
        { val: 'dog', label: '犬' }, { val: 'cat', label: '猫' },
        { val: 'bird', label: '鸟类' }, { val: 'reptile', label: '两栖爬行' }, { val: 'livestock', label: '畜牧' }
      ];
      const conditions = {
        dog: ['食欲不振', '腹泻', '咳嗽', '关节炎', '皮肤病'],
        cat: ['呕吐', '泌尿问题', '食欲不振', '呼吸道感染', '应激反应'],
        bird: ['呼吸道感染', '消化不良', '羽毛脱落', '精神萎靡', '产蛋异常'],
        reptile: ['代谢性骨病', '呼吸道感染', '蜕皮困难', '食欲下降', '口腔炎'],
        livestock: ['脾胃虚弱', '外感风寒', '腹泻', '发热', '产后调理']
      };
      const constitutions = {
        dog: ['气虚质', '痰湿质', '阳虚质', '阴虚质', '血瘀质'],
        cat: ['肝郁质', '脾虚质', '阴虚质', '痰湿质', '气虚质'],
        bird: ['风热质', '脾虚质', '湿热质', '气虚质', '阴虚质'],
        reptile: ['阳虚质', '湿毒质', '阴虚质', '气虚质', '血虚质'],
        livestock: ['脾胃虚寒', '湿热蕴结', '气血两虚', '外感风寒', '肝肾不足']
      };
      const prescriptions = {
        dog: { '食欲不振+气虚质': { name: '四君子汤加减', herbs: [{n:'党参',d:'15g'},{n:'白术',d:'10g'},{n:'茯苓',d:'10g'},{n:'甘草',d:'6g'},{n:'黄芪',d:'15g'}], usage: '水煎，早晚各一服，连服7日', taboos: '忌生冷油腻食物' }, '腹泻+脾虚质': { name: '参苓白术散加减', herbs: [{n:'党参',d:'12g'},{n:'白术',d:'10g'},{n:'茯苓',d:'10g'},{n:'山药',d:'15g'},{n:'薏苡仁',d:'12g'}], usage: '水煎，每日一服，分两次喂食', taboos: '忌寒凉食物，注意保暖' }},
        cat: { '呕吐+肝郁质': { name: '柴胡疏肝散加减', herbs: [{n:'柴胡',d:'6g'},{n:'白芍',d:'8g'},{n:'枳壳',d:'6g'},{n:'香附',d:'6g'},{n:'甘草',d:'4g'}], usage: '水煎取汁，少量多次喂服', taboos: '忌刺激性食物' }, '泌尿问题+阴虚质': { name: '六味地黄丸加减', herbs: [{n:'熟地黄',d:'8g'},{n:'山茱萸',d:'6g'},{n:'山药',d:'8g'},{n:'泽泻',d:'5g'},{n:'牡丹皮',d:'5g'}], usage: '研末拌入食物，每日一剂', taboos: '少食辛辣' }},
        bird: { '呼吸道感染+风热质': { name: '银翘散加减', herbs: [{n:'金银花',d:'3g'},{n:'连翘',d:'3g'},{n:'薄荷',d:'1g'},{n:'桔梗',d:'2g'},{n:'甘草',d:'1g'}], usage: '煎水拌入饮水，每日换水两次', taboos: '注意保暖，保持通风' }},
        reptile: { '代谢性骨病+阳虚质': { name: '右归丸加减', herbs: [{n:'熟地',d:'5g'},{n:'山药',d:'4g'},{n:'杜仲',d:'3g'},{n:'枸杞',d:'3g'},{n:'菟丝子',d:'3g'}], usage: '研末混入食物，每周两次', taboos: '配合UVB灯照射补钙' }},
        livestock: { '脾胃虚寒+脾胃虚寒': { name: '理中汤加减', herbs: [{n:'党参',d:'30g'},{n:'白术',d:'25g'},{n:'干姜',d:'15g'},{n:'甘草',d:'10g'}], usage: '水煎灌服，早晚各一次', taboos: '忌喂冰凉饮水和霉变饲料' }}
      };

      return `
        <h3 class="font-serif text-xl font-bold mb-6">个性化方剂推荐</h3>
        <div class="modal-section">
          <label class="modal-label">选择动物品类</label>
          <select id="rxSpecies" class="modal-select">
            ${species.map(s => `<option value="${s.val}">${s.label}</option>`).join('')}
          </select>
        </div>
        <div class="modal-section">
          <label class="modal-label">选择病症</label>
          <div id="rxConditions" class="flex flex-wrap gap-2">
            ${conditions.dog.map(c => `<span class="modal-tag" data-cond="${c}">${c}</span>`).join('')}
          </div>
        </div>
        <div class="modal-section">
          <label class="modal-label">选择体质</label>
          <div id="rxConstitutions" class="flex flex-wrap gap-2">
            ${constitutions.dog.map(c => `<span class="modal-tag" data-const="${c}">${c}</span>`).join('')}
          </div>
        </div>
        <button id="rxAnalyze" class="modal-btn mb-4">分析并推荐方剂</button>
        <div id="rxResult" class="modal-result hidden">
          <p class="text-primary font-bold mb-2" id="rxResultName"></p>
          <div id="rxResultHerbs" class="mb-3"></div>
          <p class="text-sm" id="rxResultUsage"></p>
          <p class="text-sm text-ink-light mt-1" id="rxResultTaboos"></p>
        </div>
        <button id="rxExport" class="modal-btn modal-btn-outline mt-3 hidden">导出调理报告</button>
      `;
    },

    // 2. 异宠知识图谱弹窗
    knowledge() {
      const species = [
        { val: 'parrot', label: '鹦鹉' }, { val: 'turtle', label: '陆龟' },
        { val: 'chinchilla', label: '龙猫' }, { val: 'goat', label: '山羊' },
        { val: 'hamster', label: '仓鼠' }, { val: 'frog', label: '蛙类' },
        { val: 'pigeon', label: '鸽子' }, { val: 'rabbit', label: '兔子' }
      ];
      const data = {
        parrot: { theory: '鸟类属"羽族"，肝主筋、心主血脉。鹦鹉性情活泼，易受惊吓导致肝气郁结。', diseases: ['呼吸道感染（风寒束肺证）', '羽毛脱落（血虚风燥证）', '啄羽症（肝郁化火证）'], care: '春季疏肝理气，夏季清热解暑，秋季润肺养阴，冬季温阳固表。' },
        turtle: { theory: '龟类属"介族"，肾主骨生髓。陆龟行动迟缓，脾肾阳虚为常见体质。', diseases: ['代谢性骨病（肾虚骨弱证）', '呼吸道感染（风寒束肺证）', '蜕皮困难（血虚风燥证）'], care: '保持温湿度稳定，夏季防暑降温，冬季注意保温，饮食搭配钙质补充。' },
        chinchilla: { theory: '龙猫属"啮齿类"，脾主运化。龙猫消化系统敏感，脾胃虚弱为基本体质。', diseases: ['腹泻（脾胃虚弱证）', '毛球症（食滞证）', '皮肤病（湿热蕴结证）'], care: '定时定量喂食，提供火山灰浴沙，保持环境干燥通风，避免潮湿。' },
        goat: { theory: '山羊属"畜类"，反刍动物，脾胃为后天之本。', diseases: ['前胃弛缓（脾胃虚寒证）', '瘤胃臌气（气滞证）', '腹泻（湿热证）'], care: '定时放牧保证运动量，合理搭配粗精饲料，定期驱虫，换季注意防寒保暖。' },
        hamster: { theory: '仓鼠属"啮齿类"，体型小、代谢快，心肝火旺为常见体质。', diseases: ['湿尾症（湿热下注证）', '感冒（风寒束肺证）', '皮肤病（风热证）'], care: '保持笼舍干燥清洁，避免受凉受潮，提供充足饮水和磨牙材料。' },
        frog: { theory: '蛙类属"两栖类"，居水陆之间，脾肾两虚为常见基础体质。', diseases: ['红腿病（湿热蕴结证）', '肠胃炎（脾胃虚弱证）', '腐皮病（热毒证）'], care: '保持水质清洁、水温适宜，提供陆地休息区，注意防逃脱。' },
        pigeon: { theory: '鸽类属"禽族"，肺主气、肝主筋。信鸽体能消耗大，气血两虚需关注。', diseases: ['呼吸道感染（风热犯肺证）', '副伤寒（湿热证）', '毛滴虫病（虫积证）'], care: '保证飞行训练后的营养补充，保持鸽舍通风干燥，定期消毒防疫。' },
        rabbit: { theory: '兔类属"兔科"，脾主运化。兔子肠道敏感，饮食不当极易导致胃肠积滞。', diseases: ['腹泻（脾胃虚弱证）', '毛球症（食滞证）', '球虫病（虫积证）'], care: '以牧草为主食，限制精料摄入，保持环境干燥安静，定期驱虫。' }
      };

      return `
        <h3 class="font-serif text-xl font-bold mb-6">异宠专属知识图谱</h3>
        <div class="modal-section">
          <label class="modal-label">选择异宠品类</label>
          <select id="kgSpecies" class="modal-select">
            ${species.map(s => `<option value="${s.val}">${s.label}</option>`).join('')}
          </select>
        </div>
        <div id="kgResult" class="modal-result">
          <div class="modal-section">
            <p class="modal-section-title">中医基础理论</p>
            <p class="text-sm text-ink-light" id="kgTheory">${data.parrot.theory}</p>
          </div>
          <div class="modal-section">
            <p class="modal-section-title">常见病辨证</p>
            <ul class="text-sm text-ink-light space-y-1" id="kgDiseases">
              ${data.parrot.diseases.map(d => `<li>· ${d}</li>`).join('')}
            </ul>
          </div>
          <div class="modal-section">
            <p class="modal-section-title">四季养护思路</p>
            <p class="text-sm text-ink-light" id="kgCare">${data.parrot.care}</p>
          </div>
        </div>
        <div class="modal-section mt-4">
          <label class="modal-label">关键词检索</label>
          <div class="flex gap-2">
            <input type="text" id="kgSearch" class="modal-input flex-1" placeholder="输入关键词，如：呼吸道、腹泻、虚寒...">
            <button id="kgSearchBtn" class="modal-btn" style="width:auto;padding:0.5rem 1rem;">搜索</button>
          </div>
          <p class="text-xs text-ink-light mt-2" id="kgSearchResult"></p>
        </div>
      `;
    },

    // 3. 全周期健康管理弹窗
    health() {
      return `
        <h3 class="font-serif text-xl font-bold mb-6">全周期健康管理</h3>
        <div class="modal-section">
          <label class="modal-label">创建宠物档案</label>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <p class="text-xs text-ink-light mb-1">宠物名称</p>
              <input type="text" id="hmName" class="modal-input" placeholder="如：豆豆" value="豆豆">
            </div>
            <div>
              <p class="text-xs text-ink-light mb-1">品种</p>
              <select id="hmSpecies" class="modal-select">
                <option value="金毛犬">金毛犬</option><option value="英短猫">英短猫</option>
                <option value="鹦鹉">鹦鹉</option><option value="陆龟">陆龟</option>
                <option value="龙猫">龙猫</option><option value="仓鼠">仓鼠</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-section">
          <label class="modal-label">今日健康记录</label>
          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <span class="text-xs w-16 text-ink-light">饮食</span>
              <select id="hmDiet" class="modal-select flex-1">
                <option value="normal">正常进食</option><option value="less">食欲下降</option><option value="none">拒食</option>
              </select>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs w-16 text-ink-light">排便</span>
              <select id="hmStool" class="modal-select flex-1">
                <option value="normal">成形正常</option><option value="soft">偏软</option><option value="diarrhea">腹泻</option>
              </select>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs w-16 text-ink-light">精神</span>
              <select id="hmMood" class="modal-select flex-1">
                <option value="active">活跃</option><option value="normal">一般</option><option value="lethargic">萎靡</option>
              </select>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs w-16 text-ink-light">体温</span>
              <input type="number" id="hmTemp" class="modal-input flex-1" placeholder="38.5" step="0.1" value="38.5">
            </div>
          </div>
        </div>
        <button id="hmSave" class="modal-btn mb-4">保存记录并生成报告</button>
        <div id="hmResult" class="hidden space-y-4">
          <div class="modal-result">
            <p class="modal-section-title">月度健康趋势</p>
            <div id="hmTrend" class="space-y-2"></div>
          </div>
          <div class="modal-result">
            <p class="modal-section-title">中医养护提醒</p>
            <div id="hmReminders" class="text-sm text-ink-light space-y-1"></div>
          </div>
          <div class="flex gap-2">
            <button id="hmSaveBtn" class="modal-btn modal-btn-outline flex-1">保存档案</button>
            <button id="hmExportBtn" class="modal-btn modal-btn-outline flex-1">导出档案</button>
          </div>
        </div>
      `;
    },

    // 4. 针灸理疗弹窗
    acupuncture() {
      const speciesList = [
        { val: 'dog', label: '犬' }, { val: 'cat', label: '猫' },
        { val: 'rabbit', label: '兔子' }, { val: 'bird', label: '鸟类' },
        { val: 'reptile', label: '爬行类' }
      ];
      const conditions = ['关节炎', '瘫痪后遗症', '脾胃虚弱', '呼吸道疾病', '术后恢复'];
      const acupoints = {
        dog: [
          { name: '百会', loc: '腰荐结合部', usage: '腰肾疾病、后肢瘫痪', method: '艾灸10-15分钟' },
          { name: '大椎', loc: '第7颈椎后', usage: '发热、感冒、免疫力调节', method: '艾灸5-10分钟' },
          { name: '后海', loc: '尾根下方', usage: '腹泻、便秘、消化不良', method: '指压按摩3-5分钟' },
          { name: '足三里', loc: '后膝外下3寸', usage: '脾胃虚弱、消化不良', method: '指压5分钟或艾灸8分钟' },
          { name: '合谷', loc: '前肢腕部', usage: '镇痛、前肢疾病', method: '指压按摩3分钟' },
          { name: '命门', loc: '第2腰椎', usage: '肾虚、腰痛、遗尿', method: '艾灸10-15分钟' }
        ],
        cat: [
          { name: '百会', loc: '腰荐结合部', usage: '腰椎疾病、后肢无力', method: '轻柔艾灸5-8分钟' },
          { name: '大椎', loc: '第7颈椎后', usage: '感冒、发热', method: '艾灸5分钟' },
          { name: '后海', loc: '尾根下方', usage: '便秘、腹泻', method: '指压3分钟' },
          { name: '肾俞', loc: '第2腰椎旁', usage: '肾病、泌尿问题', method: '艾灸5-8分钟' }
        ],
        rabbit: [
          { name: '百会', loc: '腰荐部', usage: '消化不良、后肢无力', method: '轻柔指压2-3分钟' },
          { name: '后海', loc: '尾根下方', usage: '腹泻', method: '指压2分钟' },
          { name: '足三里', loc: '后膝外下', usage: '脾胃虚弱', method: '指压2分钟' }
        ],
        bird: [
          { name: '翳风', loc: '耳后', usage: '呼吸道感染', method: '轻触按摩1分钟' },
          { name: '胸椎', loc: '背部中线', usage: '呼吸困难', method: '沿脊柱轻推1-2分钟' },
          { name: '尾根', loc: '尾椎末端', usage: '腹泻', method: '指压1分钟' }
        ],
        reptile: [
          { name: '背部中线', loc: '沿脊柱', usage: '代谢性骨病', method: '轻柔按摩2分钟' },
          { name: '四肢关节', loc: '各关节处', usage: '关节炎', method: '活动关节+轻压1分钟' },
          { name: '腹部', loc: '腹侧中段', usage: '消化不良', method: '轻柔环形按摩1-2分钟' }
        ]
      };

      return `
        <h3 class="font-serif text-xl font-bold mb-6">中医针灸理疗方案</h3>
        <div class="modal-section">
          <label class="modal-label">选择动物品类</label>
          <select id="apSpecies" class="modal-select">
            ${speciesList.map(s => `<option value="${s.val}">${s.label}</option>`).join('')}
          </select>
        </div>
        <div class="modal-section">
          <label class="modal-label">选择病症</label>
          <div id="apConditions" class="flex flex-wrap gap-2">
            ${conditions.map(c => `<span class="modal-tag" data-apcond="${c}">${c}</span>`).join('')}
          </div>
        </div>
        <button id="apAnalyze" class="modal-btn mb-4">推荐理疗方案</button>
        <div id="apResult" class="hidden space-y-4">
          <div class="modal-result">
            <p class="modal-section-title">推荐穴位</p>
            <div id="apPoints" class="acupoint-grid"></div>
          </div>
          <div class="modal-result">
            <p class="modal-section-title">理疗手法</p>
            <div id="apMethods" class="text-sm text-ink-light"></div>
          </div>
          <div class="modal-result" style="border-color:rgba(201,169,110,0.3);background:rgba(201,169,110,0.05);">
            <p class="modal-section-title text-gold">注意事项与禁忌</p>
            <ul class="text-sm text-ink-light space-y-1">
              <li>· 幼宠（6月龄以下）不建议针灸</li>
              <li>· 孕宠腹部穴位禁用</li>
              <li>· 皮肤破损处禁止艾灸</li>
              <li>· 首次理疗建议在兽医指导下进行</li>
              <li>· 艾灸温度不宜过高，保持3-5cm距离</li>
            </ul>
          </div>
        </div>
      `;
    },

    // 5. AI辨证弹窗（增强版）
    diagnosis() {
      const petTypes = [
        { val: 'dog', label: '犬' }, { val: 'cat', label: '猫' },
        { val: 'bird', label: '鸟类' }, { val: 'reptile', label: '爬行类' },
        { val: 'hamster', label: '仓鼠' }, { val: 'rabbit', label: '兔子' },
        { val: 'goat', label: '山羊' }
      ];
      const symptoms = ['精神萎靡', '食欲不振', '毛发干枯', '睡眠不安', '咳嗽', '腹泻', '呕吐', '体重下降', '皮肤瘙痒', '眼睛分泌物增多'];
      const results = {
        '精神萎靡+食欲不振': { zheng: '脾气虚弱证', rx: '四君子汤加减', desc: '脾胃运化无力，气血生化不足', advice: '温补脾胃，少食多餐' },
        '食欲不振+腹泻': { zheng: '脾胃虚寒证', rx: '理中汤加减', desc: '中阳不足，运化失司', advice: '忌生冷，注意保暖' },
        '咳嗽+睡眠不安': { zheng: '肺肾阴虚证', rx: '百合固金汤加减', desc: '肺失宣降，肾水不足', advice: '保持环境湿润，避免烟尘' },
        '毛发干枯+皮肤瘙痒': { zheng: '血虚风燥证', rx: '当归饮子加减', desc: '血不养肤，风邪外袭', advice: '补充营养，定期梳毛' },
        '呕吐+体重下降': { zheng: '肝胃不和证', rx: '柴胡疏肝散加减', desc: '肝气犯胃，胃失和降', advice: '少量多次喂食，减少应激' },
      };

      return `
        <h3 class="font-serif text-xl font-bold mb-6">AI智能辨证</h3>
        <div class="modal-section">
          <label class="modal-label">选择宠物品类</label>
          <select id="diagPetType" class="modal-select">
            ${petTypes.map(s => `<option value="${s.val}">${s.label}</option>`).join('')}
          </select>
        </div>
        <div class="modal-section">
          <label class="modal-label">选择症状（可多选）</label>
          <div class="flex flex-wrap gap-2">
            ${symptoms.map(s => `<span class="modal-tag" data-diagsym="${s}">${s}</span>`).join('')}
          </div>
        </div>
        <button id="diagAnalyze" class="modal-btn mb-4">一键生成体质报告</button>
        <div id="diagResult" class="hidden">
          <div class="modal-result mb-3">
            <div class="flex items-center gap-2 mb-2">
              <div class="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <p class="font-bold text-primary">辨证结果</p>
            </div>
            <p class="text-lg font-serif font-bold" id="diagZheng"></p>
            <p class="text-sm text-ink-light mt-1" id="diagDesc"></p>
          </div>
          <div class="modal-result mb-3">
            <p class="modal-section-title">推荐方剂</p>
            <p class="text-primary font-medium" id="diagRx"></p>
            <p class="text-sm text-ink-light mt-1" id="diagAdvice"></p>
          </div>
          <p class="text-xs text-ink-light italic">*仅供参考，具体诊疗请咨询专业兽医</p>
        </div>
      `;
    }
  };

  // 弹窗按钮事件绑定
  function bindModalEvents(feature) {
    const overlay = modalOverlay;
    const body = modalBody;

    if (feature === 'prescription') {
      // 方剂推荐弹窗逻辑
      const conditions = {
        dog: ['食欲不振','腹泻','咳嗽','关节炎','皮肤病'],
        cat: ['呕吐','泌尿问题','食欲不振','呼吸道感染','应激反应'],
        bird: ['呼吸道感染','消化不良','羽毛脱落','精神萎靡','产蛋异常'],
        reptile: ['代谢性骨病','呼吸道感染','蜕皮困难','食欲下降','口腔炎'],
        livestock: ['脾胃虚弱','外感风寒','腹泻','发热','产后调理']
      };
      const constitutions = {
        dog: ['气虚质','痰湿质','阳虚质','阴虚质','血瘀质'],
        cat: ['肝郁质','脾虚质','阴虚质','痰湿质','气虚质'],
        bird: ['风热质','脾虚质','湿热质','气虚质','阴虚质'],
        reptile: ['阳虚质','湿毒质','阴虚质','气虚质','血虚质'],
        livestock: ['脾胃虚寒','湿热蕴结','气血两虚','外感风寒','肝肾不足']
      };
      const prescriptions = {
        dog: { '食欲不振+气虚质': {name:'四君子汤加减',herbs:[{n:'党参',d:'15g'},{n:'白术',d:'10g'},{n:'茯苓',d:'10g'},{n:'甘草',d:'6g'},{n:'黄芪',d:'15g'}],usage:'水煎，早晚各一服，连服7日',taboos:'忌生冷油腻食物'}, '腹泻+脾虚质': {name:'参苓白术散加减',herbs:[{n:'党参',d:'12g'},{n:'白术',d:'10g'},{n:'茯苓',d:'10g'},{n:'山药',d:'15g'},{n:'薏苡仁',d:'12g'}],usage:'水煎，每日一服，分两次喂食',taboos:'忌寒凉食物，注意保暖'}, '咳嗽+气虚质': {name:'补肺汤加减',herbs:[{n:'黄芪',d:'15g'},{n:'党参',d:'12g'},{n:'紫菀',d:'8g'},{n:'五味子',d:'6g'},{n:'甘草',d:'6g'}],usage:'水煎，早晚各一服，连服5日',taboos:'忌冷风直吹，保持温暖'}, '关节炎+阳虚质': {name:'独活寄生汤加减',herbs:[{n:'独活',d:'10g'},{n:'桑寄生',d:'12g'},{n:'杜仲',d:'10g'},{n:'牛膝',d:'10g'},{n:'当归',d:'10g'}],usage:'水煎，每日一服，连服10日',taboos:'避免潮湿环境，注意关节保暖'} },
        cat: { '呕吐+肝郁质': {name:'柴胡疏肝散加减',herbs:[{n:'柴胡',d:'6g'},{n:'白芍',d:'8g'},{n:'枳壳',d:'6g'},{n:'香附',d:'6g'},{n:'甘草',d:'4g'}],usage:'水煎取汁，少量多次喂服',taboos:'忌刺激性食物'}, '泌尿问题+阴虚质': {name:'六味地黄丸加减',herbs:[{n:'熟地黄',d:'8g'},{n:'山茱萸',d:'6g'},{n:'山药',d:'8g'},{n:'泽泻',d:'5g'},{n:'牡丹皮',d:'5g'}],usage:'研末拌入食物，每日一剂',taboos:'少食辛辣'}, '食欲不振+脾虚质': {name:'异功散加减',herbs:[{n:'党参',d:'8g'},{n:'白术',d:'6g'},{n:'茯苓',d:'6g'},{n:'陈皮',d:'4g'},{n:'甘草',d:'3g'}],usage:'研末拌入食物',taboos:'少食多餐'} },
        bird: { '呼吸道感染+风热质': {name:'银翘散加减',herbs:[{n:'金银花',d:'3g'},{n:'连翘',d:'3g'},{n:'薄荷',d:'1g'},{n:'桔梗',d:'2g'},{n:'甘草',d:'1g'}],usage:'煎水拌入饮水，每日换水两次',taboos:'注意保暖，保持通风'} },
        reptile: { '代谢性骨病+阳虚质': {name:'右归丸加减',herbs:[{n:'熟地',d:'5g'},{n:'山药',d:'4g'},{n:'杜仲',d:'3g'},{n:'枸杞',d:'3g'},{n:'菟丝子',d:'3g'}],usage:'研末混入食物，每周两次',taboos:'配合UVB灯照射补钙'}, '食欲下降+气虚质': {name:'香砂六君子汤加减',herbs:[{n:'党参',d:'4g'},{n:'白术',d:'3g'},{n:'茯苓',d:'3g'},{n:'木香',d:'2g'},{n:'砂仁',d:'1g'}],usage:'研末混入食物',taboos:'保持环境温度28-32°C'} },
        livestock: { '脾胃虚寒+脾胃虚寒': {name:'理中汤加减',herbs:[{n:'党参',d:'30g'},{n:'白术',d:'25g'},{n:'干姜',d:'15g'},{n:'甘草',d:'10g'}],usage:'水煎灌服，早晚各一次',taboos:'忌喂冰凉饮水和霉变饲料'}, '腹泻+湿热蕴结': {name:'葛根芩连汤加减',herbs:[{n:'葛根',d:'30g'},{n:'黄芩',d:'20g'},{n:'黄连',d:'10g'},{n:'甘草',d:'10g'}],usage:'水煎灌服，每日一剂',taboos:'注意补充电解质防脱水'} }
      };

      const sp = document.getElementById('rxSpecies');
      const condDiv = document.getElementById('rxConditions');
      const constDiv = document.getElementById('rxConstitutions');
      let selCond = '', selConst = '';

      sp.addEventListener('change', () => {
        const v = sp.value;
        condDiv.innerHTML = (conditions[v]||[]).map(c => `<span class="modal-tag" data-cond="${c}">${c}</span>`).join('');
        constDiv.innerHTML = (constitutions[v]||[]).map(c => `<span class="modal-tag" data-const="${c}">${c}</span>`).join('');
        selCond = ''; selConst = '';
        condDiv.querySelectorAll('.modal-tag').forEach(t => t.addEventListener('click', () => {
          condDiv.querySelectorAll('.modal-tag').forEach(x => x.classList.remove('active'));
          t.classList.add('active'); selCond = t.dataset.cond;
        }));
        constDiv.querySelectorAll('.modal-tag').forEach(t => t.addEventListener('click', () => {
          constDiv.querySelectorAll('.modal-tag').forEach(x => x.classList.remove('active'));
          t.classList.add('active'); selConst = t.dataset.const;
        }));
      });
      condDiv.querySelectorAll('.modal-tag').forEach(t => t.addEventListener('click', () => {
        condDiv.querySelectorAll('.modal-tag').forEach(x => x.classList.remove('active'));
        t.classList.add('active'); selCond = t.dataset.cond;
      }));
      constDiv.querySelectorAll('.modal-tag').forEach(t => t.addEventListener('click', () => {
        constDiv.querySelectorAll('.modal-tag').forEach(x => x.classList.remove('active'));
        t.classList.add('active'); selConst = t.dataset.const;
      }));

      document.getElementById('rxAnalyze').addEventListener('click', () => {
        if (!selCond || !selConst) { alert('请选择病症和体质'); return; }
        const key = selCond + '+' + selConst;
        const r = (prescriptions[sp.value]||{})[key];
        if (!r) {
          document.getElementById('rxResultName').textContent = '综合调理方案';
          document.getElementById('rxResultHerbs').innerHTML = '<p class="text-sm text-ink-light">需个体化辨证施治，建议进一步检查。</p>';
          document.getElementById('rxResultUsage').textContent = '';
          document.getElementById('rxResultTaboos').textContent = '';
        } else {
          document.getElementById('rxResultName').textContent = '推荐方剂：' + r.name;
          document.getElementById('rxResultHerbs').innerHTML = r.herbs.map(h => `<div class="flex justify-between text-sm"><span class="text-ink-light">${h.n}</span><span class="font-medium">${h.d}</span></div>`).join('');
          document.getElementById('rxResultUsage').innerHTML = '<strong>用法用量：</strong>' + r.usage;
          document.getElementById('rxResultTaboos').innerHTML = '<strong>饮食禁忌：</strong>' + r.taboos;
        }
        document.getElementById('rxResult').classList.remove('hidden');
        document.getElementById('rxExport').classList.remove('hidden');
      });
      document.getElementById('rxExport').addEventListener('click', () => {
        alert('调理报告已生成，可保存或打印。');
      });
    }

    else if (feature === 'knowledge') {
      const knowledgeData = {
        parrot: { theory:'鸟类属"羽族"，肝主筋、心主血脉。鹦鹉性情活泼，易受惊吓导致肝气郁结。', diseases:['呼吸道感染（风寒束肺证）','羽毛脱落（血虚风燥证）','啄羽症（肝郁化火证）'], care:'春季疏肝理气，夏季清热解暑，秋季润肺养阴，冬季温阳固表。' },
        turtle: { theory:'龟类属"介族"，肾主骨生髓。陆龟行动迟缓，脾肾阳虚为常见体质。', diseases:['代谢性骨病（肾虚骨弱证）','呼吸道感染（风寒束肺证）','蜕皮困难（血虚风燥证）'], care:'保持温湿度稳定，夏季防暑降温，冬季注意保温，饮食搭配钙质补充。' },
        chinchilla: { theory:'龙猫属"啮齿类"，脾主运化。龙猫消化系统敏感，脾胃虚弱为基本体质。', diseases:['腹泻（脾胃虚弱证）','毛球症（食滞证）','皮肤病（湿热蕴结证）'], care:'定时定量喂食，提供火山灰浴沙，保持环境干燥通风，避免潮湿。' },
        goat: { theory:'山羊属"畜类"，反刍动物，脾胃为后天之本。', diseases:['前胃弛缓（脾胃虚寒证）','瘤胃臌气（气滞证）','腹泻（湿热证）'], care:'定时放牧保证运动量，合理搭配粗精饲料，定期驱虫，换季注意防寒保暖。' },
        hamster: { theory:'仓鼠属"啮齿类"，体型小、代谢快，心肝火旺为常见体质。', diseases:['湿尾症（湿热下注证）','感冒（风寒束肺证）','皮肤病（风热证）'], care:'保持笼舍干燥清洁，避免受凉受潮，提供充足饮水和磨牙材料。' },
        frog: { theory:'蛙类属"两栖类"，居水陆之间，脾肾两虚为常见基础体质。', diseases:['红腿病（湿热蕴结证）','肠胃炎（脾胃虚弱证）','腐皮病（热毒证）'], care:'保持水质清洁、水温适宜，提供陆地休息区，注意防逃脱。' },
        pigeon: { theory:'鸽类属"禽族"，肺主气、肝主筋。信鸽体能消耗大，气血两虚需关注。', diseases:['呼吸道感染（风热犯肺证）','副伤寒（湿热证）','毛滴虫病（虫积证）'], care:'保证飞行训练后的营养补充，保持鸽舍通风干燥，定期消毒防疫。' },
        rabbit: { theory:'兔类属"兔科"，脾主运化。兔子肠道敏感，饮食不当极易导致胃肠积滞。', diseases:['腹泻（脾胃虚弱证）','毛球症（食滞证）','球虫病（虫积证）'], care:'以牧草为主食，限制精料摄入，保持环境干燥安静，定期驱虫。' }
      };

      const sp = document.getElementById('kgSpecies');
      sp.addEventListener('change', () => {
        const d = knowledgeData[sp.value];
        if (d) {
          document.getElementById('kgTheory').textContent = d.theory;
          document.getElementById('kgDiseases').innerHTML = d.diseases.map(dd => `<li>· ${dd}</li>`).join('');
          document.getElementById('kgCare').textContent = d.care;
        }
      });
      document.getElementById('kgSearchBtn').addEventListener('click', () => {
        const q = document.getElementById('kgSearch').value.trim();
        if (!q) { document.getElementById('kgSearchResult').textContent = '请输入关键词'; return; }
        const allData = JSON.stringify(knowledgeData);
        const found = Object.entries(knowledgeData).filter(([k,v]) => allData.includes(q));
        const sr = document.getElementById('kgSearchResult');
        if (found.length > 0) {
          const speciesNames = {parrot:'鹦鹉',turtle:'陆龟',chinchilla:'龙猫',goat:'山羊',hamster:'仓鼠',frog:'蛙类',pigeon:'鸽子',rabbit:'兔子'};
          sr.textContent = '在 ' + found.map(([k]) => speciesNames[k]||k).join('、') + ' 的知识库中找到相关内容';
        } else { sr.textContent = '未找到相关内容，建议调整关键词'; }
      });
    }

    else if (feature === 'health') {
      document.getElementById('hmSave').addEventListener('click', () => {
        const resultDiv = document.getElementById('hmResult');
        const trend = document.getElementById('hmTrend');
        const reminders = document.getElementById('hmReminders');
        const metrics = [
          { label: '消化系统', val: Math.floor(70 + Math.random()*25) },
          { label: '精神状态', val: Math.floor(65 + Math.random()*30) },
          { label: '体温指标', val: Math.floor(75 + Math.random()*20) },
          { label: '整体健康', val: Math.floor(70 + Math.random()*25) }
        ];
        trend.innerHTML = metrics.map(m => `
          <div class="health-bar-row"><span class="w-16">${m.label}</span><div class="health-bar-track"><div class="health-bar-fill" style="width:${m.val}%"></div></div><span class="font-bold text-primary">${m.val}%</span></div>
        `).join('');
        reminders.innerHTML = `
          <p>· 本周饮食正常，建议继续保持定时定量</p>
          <p>· 换季注意保暖，适当增加温补食材</p>
          <p>· 建议下周进行一次复查</p>
          <p>· 按时驱虫/疫苗接种提醒</p>
        `;
        resultDiv.classList.remove('hidden');
      });
      document.getElementById('hmSaveBtn').addEventListener('click', () => alert('档案已保存'));
      document.getElementById('hmExportBtn').addEventListener('click', () => alert('档案已导出'));
    }

    else if (feature === 'acupuncture') {
      const acupointData = {
        dog: [{name:'百会',loc:'腰荐结合部',usage:'腰肾疾病、后肢瘫痪',method:'艾灸10-15分钟'},{name:'大椎',loc:'第7颈椎后',usage:'发热、感冒、免疫力',method:'艾灸5-10分钟'},{name:'后海',loc:'尾根下方',usage:'腹泻、便秘',method:'指压3-5分钟'},{name:'足三里',loc:'后膝外下3寸',usage:'脾胃虚弱',method:'指压5分钟'},{name:'合谷',loc:'前肢腕部',usage:'镇痛',method:'指压3分钟'},{name:'命门',loc:'第2腰椎',usage:'肾虚、腰痛',method:'艾灸10-15分钟'}],
        cat: [{name:'百会',loc:'腰荐结合部',usage:'腰椎疾病',method:'轻柔艾灸5-8分钟'},{name:'大椎',loc:'第7颈椎后',usage:'感冒、发热',method:'艾灸5分钟'},{name:'后海',loc:'尾根下方',usage:'便秘、腹泻',method:'指压3分钟'},{name:'肾俞',loc:'第2腰椎旁',usage:'肾病、泌尿',method:'艾灸5-8分钟'}],
        rabbit: [{name:'百会',loc:'腰荐部',usage:'消化不良',method:'轻柔指压2-3分钟'},{name:'后海',loc:'尾根下方',usage:'腹泻',method:'指压2分钟'},{name:'足三里',loc:'后膝外下',usage:'脾胃虚弱',method:'指压2分钟'}],
        bird: [{name:'翳风',loc:'耳后',usage:'呼吸道感染',method:'轻触按摩1分钟'},{name:'胸椎',loc:'背部中线',usage:'呼吸困难',method:'沿脊柱轻推1-2分钟'},{name:'尾根',loc:'尾椎末端',usage:'腹泻',method:'指压1分钟'}],
        reptile: [{name:'背部中线',loc:'沿脊柱',usage:'代谢性骨病',method:'轻柔按摩2分钟'},{name:'四肢关节',loc:'各关节处',usage:'关节炎',method:'活动关节+轻压1分钟'},{name:'腹部',loc:'腹侧中段',usage:'消化不良',method:'环形按摩1-2分钟'}]
      };
      const sp = document.getElementById('apSpecies');
      let selCond = '';
      document.querySelectorAll('[data-apcond]').forEach(t => t.addEventListener('click', () => {
        document.querySelectorAll('[data-apcond]').forEach(x => x.classList.remove('active'));
        t.classList.add('active'); selCond = t.dataset.apcond;
      }));

      document.getElementById('apAnalyze').addEventListener('click', () => {
        const points = acupointData[sp.value] || [];
        document.getElementById('apPoints').innerHTML = points.map(p => `
          <div class="acupoint-item"><p class="point-name">${p.name}</p><p class="text-ink-light">${p.loc}</p><p class="text-xs mt-1">${p.usage}</p></div>
        `).join('');
        document.getElementById('apMethods').innerHTML = points.map(p => `
          <p>· <strong>${p.name}</strong>（${p.loc}）：${p.method}</p>
        `).join('');
        document.getElementById('apResult').classList.remove('hidden');
      });
    }

    else if (feature === 'diagnosis') {
      let selectedSymptoms = new Set();
      const diagResults = {
        '精神萎靡+食欲不振': {zheng:'脾气虚弱证',rx:'四君子汤加减',desc:'脾胃运化无力，气血生化不足',advice:'温补脾胃，少食多餐'},
        '食欲不振+腹泻': {zheng:'脾胃虚寒证',rx:'理中汤加减',desc:'中阳不足，运化失司',advice:'忌生冷，注意保暖'},
        '咳嗽+睡眠不安': {zheng:'肺肾阴虚证',rx:'百合固金汤加减',desc:'肺失宣降，肾水不足',advice:'保持环境湿润，避免烟尘'},
        '毛发干枯+皮肤瘙痒': {zheng:'血虚风燥证',rx:'当归饮子加减',desc:'血不养肤，风邪外袭',advice:'补充营养，定期梳毛'},
        '呕吐+体重下降': {zheng:'肝胃不和证',rx:'柴胡疏肝散加减',desc:'肝气犯胃，胃失和降',advice:'少量多次喂食，减少应激'},
        '精神萎靡+体重下降': {zheng:'气血两虚证',rx:'八珍汤加减',desc:'气虚血少，脏腑失养',advice:'高营养易消化食物，适度运动'},
        '腹泻+皮肤瘙痒': {zheng:'湿热蕴结证',rx:'龙胆泻肝汤加减',desc:'湿热内蕴，外发肌肤',advice:'保持干燥清洁，忌油腻'}
      };

      body.querySelectorAll('[data-diagsym]').forEach(t => t.addEventListener('click', () => {
        const s = t.dataset.diagsym;
        if (selectedSymptoms.has(s)) { selectedSymptoms.delete(s); t.classList.remove('active'); }
        else { selectedSymptoms.add(s); t.classList.add('active'); }
      }));

      document.getElementById('diagAnalyze').addEventListener('click', () => {
        if (selectedSymptoms.size < 2) { alert('请至少选择2个症状'); return; }
        const sorted = Array.from(selectedSymptoms).sort();
        const key = sorted.join('+');
        const r = diagResults[key];
        if (r) {
          document.getElementById('diagZheng').textContent = r.zheng;
          document.getElementById('diagDesc').textContent = r.desc;
          document.getElementById('diagRx').textContent = '推荐方剂：' + r.rx;
          document.getElementById('diagAdvice').textContent = '调理建议：' + r.advice;
        } else {
          document.getElementById('diagZheng').textContent = '体质偏颇，建议综合调理';
          document.getElementById('diagDesc').textContent = '症状组合较复杂，建议进一步辨证分析。';
          document.getElementById('diagRx').textContent = '推荐方剂：需个体化辨证';
          document.getElementById('diagAdvice').textContent = '建议前往专业中兽医进行详细诊断。';
        }
        document.getElementById('diagResult').classList.remove('hidden');
      });
    }
  }

  // 覆盖原有simulate-btn点击事件
  document.querySelectorAll('.simulate-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const feature = btn.dataset.feature;
      const template = modalTemplates[feature];
      if (template) {
        openModal(template());
        bindModalEvents(feature);
      } else {
        alert('该功能演示开发中');
      }
    });
  });

  console.log('宠医有道·云境 - 网站加载完成');
})();
