/**
 * 问卷逻辑模块
 */

const Questionnaire = {
  currentStep: 1,
  totalSteps: 3,
  answers: {
    style: null,
    occasions: [],
    color: null
  },

  init() {
    this.updateProgress();
    this.setupNavigation();
  },

  updateProgress() {
    const progress = (this.currentStep / this.totalSteps) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
    document.getElementById('progressText').textContent = `${this.currentStep}/${this.totalSteps}`;

    // 显示/隐藏当前问题
    document.querySelectorAll('.question-container').forEach((container, index) => {
      container.style.display = (index + 1) === this.currentStep ? 'block' : 'none';
    });

    // 更新按钮状态
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    prevBtn.style.display = this.currentStep > 1 ? 'block' : 'none';
    nextBtn.textContent = this.currentStep === this.totalSteps ? '查看结果' : '下一步';
    this.validateCurrentStep();
  },

  validateCurrentStep() {
    const nextBtn = document.getElementById('nextBtn');
    let isValid = false;

    switch (this.currentStep) {
      case 1:
        isValid = this.answers.style !== null;
        break;
      case 2:
        isValid = this.answers.occasions.length > 0;
        break;
      case 3:
        isValid = this.answers.color !== null;
        break;
    }

    nextBtn.disabled = !isValid;
  },

  setupNavigation() {
    window.selectStyle = (element) => {
      document.querySelectorAll('.option-card').forEach(card => card.classList.remove('selected'));
      element.classList.add('selected');
      this.answers.style = element.dataset.value;
      this.validateCurrentStep();
    };

    window.toggleTag = (element) => {
      const value = element.dataset.value;
      const index = this.answers.occasions.indexOf(value);

      if (index > -1) {
        this.answers.occasions.splice(index, 1);
        element.classList.remove('selected');
      } else {
        if (this.answers.occasions.length < 3) {
          this.answers.occasions.push(value);
          element.classList.add('selected');
        } else {
          NailApp.Toast.info('最多选择3个选项');
        }
      }
      this.validateCurrentStep();
    };

    window.selectColor = (element) => {
      document.querySelectorAll('.color-option').forEach(option => option.classList.remove('selected'));
      element.classList.add('selected');
      this.answers.color = element.dataset.value;
      this.validateCurrentStep();
    };

    window.prevQuestion = () => {
      if (this.currentStep > 1) {
        this.currentStep--;
        this.updateProgress();
      }
    };

    window.nextQuestion = () => {
      if (!this.validateCurrentStep()) return;

      if (this.currentStep < this.totalSteps) {
        this.currentStep++;
        this.updateProgress();
      } else {
        this.calculateResults();
      }
    };
  },

  calculateResults() {
    // 简单的AI分析逻辑
    const { style, occasions, color } = this.answers;

    // 人格类型分析
    const personalities = {
      elegant: {
        name: '优雅女神',
        description: '你气质出众，追求精致生活，适合法式、简约风格的美甲',
        traits: ['精致', '优雅', '气质'],
        recommendedStyles: ['法式线条', '简约裸色', '猫眼渐变']
      },
      sweet: {
        name: '甜美公主',
        description: '你充满少女心，可爱又温柔，适合甜美、梦幻风格的美甲',
        traits: ['可爱', '温柔', '梦幻'],
        recommendedStyles: ['樱花粉色', '蝴蝶结', '糖果色系']
      },
      cool: {
        name: '个性女王',
        description: '你独立自信，敢于尝试新鲜事物，适合个性前卫的美甲',
        traits: ['独立', '自信', '前卫'],
        recommendedStyles: ['金属质感', '几何图案', '暗黑系']
      },
      minimal: {
        name: '自然派',
        description: '你崇尚简约自然，追求舒适与实用，适合清新素雅的美甲',
        traits: ['简约', '自然', '舒适'],
        recommendedStyles: ['裸色系', '透明感', '极简线条']
      }
    };

    // 基于选择的风格确定人格
    const personality = personalities[style] || personalities.minimal;

    // 基于场合和颜色生成推荐
    const colorMapping = {
      pink: '粉色系',
      purple: '紫色系',
      red: '红色系',
      orange: '橘色系',
      nude: '裸色系',
      green: '绿色系',
      blue: '蓝色系',
      neutral: '中性色系'
    };

    const results = {
      personality: personality,
      colorPreference: colorMapping[color],
      occasions: occasions.map(o => this.getOccasionLabel(o)),
      score: this.calculateScore()
    };

    // 保存结果到Store
    NailApp.store.saveQuestionnaireResults(results);

    // 跳转到结果页
    window.location.href = './results.html';
  },

  getOccasionLabel(value) {
    const labels = {
      daily: '日常通勤',
      party: '派对聚会',
      date: '浪漫约会',
      wedding: '婚礼盛典',
      business: '商务场合',
      leisure: '休闲度假'
    };
    return labels[value] || value;
  },

  calculateScore() {
    // 简单的评分逻辑
    let score = 70;

    // 根据选择的风格加分
    if (this.answers.style) score += 10;

    // 根据选择的场合数量加分
    score += this.answers.occasions.length * 3;

    // 根据颜色选择加分
    if (this.answers.color) score += 5;

    return Math.min(100, score);
  }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  Questionnaire.init();
});