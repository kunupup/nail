/**
 * 智甲星选 - 核心JavaScript模块
 * 包含：EventBus事件总线、Store状态管理、Router路由、工具函数
 */

// ==================== EventBus 事件总线 ====================
class EventBus {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
    return () => this.off(event, callback);
  }

  emit(event, data) {
    if (this.events[event]) {
      this.events[event].forEach(callback => callback(data));
    }
  }

  off(event, callback) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
  }

  once(event, callback) {
    const wrapper = (data) => {
      callback(data);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }
}

// ==================== Store 状态管理 ====================
class Store {
  constructor() {
    this.state = {
      user: {
        id: null,
        name: '美甲达人小美',
        avatar: null,
        level: 3,
        preferences: null
      },
      favorites: [],
      tryOnHistory: [],
      questionnaireResults: null,
      currentLocation: null,
      isFirstVisit: true
    };
    this.subscribers = [];
    this.loadFromStorage();
  }

  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  notify(key, value) {
    this.subscribers.forEach(cb => cb(key, value));
    this.saveToStorage();
  }

  setUser(userData) {
    this.state.user = { ...this.state.user, ...userData };
    this.notify('user', this.state.user);
  }

  setFavorite(nail, isFavorite) {
    if (!nail) return;

    if (isFavorite) {
      // 检查是否已收藏
      const existingIndex = this.state.favorites.findIndex(f => f.id === nail.id);
      if (existingIndex === -1) {
        this.state.favorites.unshift({
          id: nail.id,
          name: nail.name,
          price: nail.price,
          likes: nail.likes,
          color: nail.color,
          h: nail.h || 180,
          addedAt: new Date().toISOString()
        });
        Toast.show('收藏成功', 'success');
      }
    } else {
      this.state.favorites = this.state.favorites.filter(f => f.id !== nail.id);
      Toast.show('已取消收藏', 'info');
    }
    this.notify('favorites', this.state.favorites);
  }

  // 更新收藏项（用于更新 likes 数等）
  updateFavorite(nail) {
    const index = this.state.favorites.findIndex(f => f.id === nail.id);
    if (index !== -1) {
      this.state.favorites[index] = { ...this.state.favorites[index], ...nail };
      this.notify('favorites', this.state.favorites);
    }
  }

  isFavorite(nailId) {
    return this.state.favorites.some(f => f.id === nailId);
  }

  // 获取收藏的美甲详情
  getFavorite(nailId) {
    return this.state.favorites.find(f => f.id === nailId);
  }

  addTryOnRecord(record) {
    record.id = Date.now();
    record.timestamp = new Date().toISOString();
    this.state.tryOnHistory.unshift(record);
    if (this.state.tryOnHistory.length > 20) {
      this.state.tryOnHistory = this.state.tryOnHistory.slice(0, 20);
    }
    this.notify('tryOnHistory', this.state.tryOnHistory);
  }

  saveQuestionnaireResults(results) {
    this.state.questionnaireResults = results;
    this.state.user.preferences = results.personality;
    this.state.isFirstVisit = false;
    this.notify('questionnaireResults', results);
  }

  setFirstVisit(isFirst) {
    this.state.isFirstVisit = isFirst;
    this.notify('isFirstVisit', isFirst);
  }

  loadFromStorage() {
    try {
      const saved = localStorage.getItem('nailAppState');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.state = { ...this.state, ...parsed };
      }
    } catch (e) {
      console.warn('Failed to load state from storage:', e);
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem('nailAppState', JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save state to storage:', e);
    }
  }

  clearAll() {
    this.state = {
      user: { id: null, name: '美甲达人小美', avatar: null, level: 3, preferences: null },
      favorites: [],
      tryOnHistory: [],
      questionnaireResults: null,
      currentLocation: null,
      isFirstVisit: true
    };
    localStorage.removeItem('nailAppState');
    this.notify('clear', null);
  }
}

// ==================== Router 路由系统 ====================
class Router {
  constructor() {
    this.currentPage = null;
    this.pages = ['welcome', 'feed', 'nearby', 'ai-tryon', 'profile', 'questionnaire', 'results', 'tryon-result'];
    this.transitionTypes = {
      'welcome->feed': 'fade',
      'feed->nearby': 'slide-left',
      'nearby->feed': 'slide-right',
      'feed->ai-tryon': 'slide-up',
      'ai-tryon->feed': 'slide-down',
      'feed->profile': 'slide-left',
      'profile->feed': 'slide-right',
      'welcome->questionnaire': 'fade',
      'questionnaire->results': 'fade',
      'results->feed': 'fade'
    };
  }

  navigateTo(pageName, options = {}) {
    const pageFile = pageName === 'tryon-result' ? 'tryon-result.html' : `${pageName}.html`;

    if (options.transition === 'none' || !this.currentPage) {
      window.location.href = `./${pageFile}`;
      return;
    }

    const transitionKey = `${this.currentPage}->${pageName}`;
    const transition = this.transitionTypes[transitionKey] || 'fade';

    document.body.classList.add(`transition-${transition}`);

    setTimeout(() => {
      window.location.href = `./${pageFile}`;
    }, 150);
  }

  setCurrentPage(pageName) {
    this.currentPage = pageName;
  }
}

// ==================== Toast 通知组件 ====================
class ToastManager {
  constructor() {
    this.container = null;
    this.queue = [];
    this.init();
  }

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 9999;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        pointer-events: none;
      `;
      document.body.appendChild(this.container);
    }
  }

  show(message, type = 'info', duration = 2000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      background: ${type === 'success' ? 'rgba(34, 197, 94, 0.9)' :
                   type === 'error' ? 'rgba(239, 68, 68, 0.9)' :
                   'rgba(0, 0, 0, 0.85)'};
      color: #fff;
      padding: 12px 24px;
      border-radius: 24px;
      font-size: 14px;
      font-weight: 500;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.3s ease;
      pointer-events: auto;
      white-space: nowrap;
    `;

    this.container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-20px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  success(message) { this.show(message, 'success'); }
  error(message) { this.show(message, 'error', 3000); }
  info(message) { this.show(message, 'info'); }
}

// ==================== Modal 弹窗组件 ====================
class ModalManager {
  constructor() {
    this.activeModal = null;
  }

  show(options) {
    const { title, content, buttons = [], onClose } = options;

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-content">
        ${title ? `<div class="modal-header"><h3>${title}</h3></div>` : ''}
        <div class="modal-body">${content}</div>
        ${buttons.length > 0 ? `
          <div class="modal-footer">
            ${buttons.map((btn, i) => `
              <button class="modal-btn modal-btn-${btn.type || 'default'}" data-index="${i}">
                ${btn.text}
              </button>
            `).join('')}
          </div>
        ` : ''}
        <button class="modal-close">&times;</button>
      </div>
    `;

    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      opacity: 0;
      transition: opacity 0.3s ease;
    `;

    const modalContent = overlay.querySelector('.modal-content');
    modalContent.style.cssText = `
      background: #fff;
      border-radius: 20px;
      padding: 24px;
      max-width: 320px;
      width: 90%;
      position: relative;
      transform: scale(0.9);
      transition: transform 0.3s ease;
    `;

    document.body.appendChild(overlay);
    this.activeModal = overlay;

    requestAnimationFrame(() => {
      overlay.style.opacity = '1';
      modalContent.style.transform = 'scale(1)';
    });

    const closeModal = () => {
      overlay.style.opacity = '0';
      modalContent.style.transform = 'scale(0.9)';
      setTimeout(() => {
        overlay.remove();
        this.activeModal = null;
        if (onClose) onClose();
      }, 300);
    };

    overlay.querySelector('.modal-close').onclick = closeModal;
    overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };

    buttons.forEach((btn, i) => {
      const btnEl = overlay.querySelector(`[data-index="${i}"]`);
      btnEl.onclick = () => {
        if (btn.onClick) btn.onClick();
        closeModal();
      };
    });

    return closeModal;
  }

  confirm(message, onConfirm, onCancel) {
    return this.show({
      content: `<p style="text-align: center; color: var(--text-primary);">${message}</p>`,
      buttons: [
        { text: '取消', type: 'secondary', onClick: onCancel },
        { text: '确认', type: 'primary', onClick: onConfirm }
      ]
    });
  }

  alert(message, onOk) {
    return this.show({
      content: `<p style="text-align: center; color: var(--text-primary);">${message}</p>`,
      buttons: [{ text: '我知道了', type: 'primary', onClick: onOk }]
    });
  }
}

// ==================== Loading 加载状态 ====================
class LoadingManager {
  constructor() {
    this.overlay = null;
    this.loadingCount = 0;
  }

  show(message = '加载中...') {
    this.loadingCount++;
    if (!this.overlay) {
      this.overlay = document.createElement('div');
      this.overlay.className = 'loading-overlay';
      this.overlay.innerHTML = `
        <div class="loading-spinner"></div>
        <p class="loading-text">${message}</p>
      `;
      this.overlay.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(255, 255, 255, 0.9);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 10001;
        gap: 16px;
      `;
      const spinner = this.overlay.querySelector('.loading-spinner');
      spinner.style.cssText = `
        width: 48px;
        height: 48px;
        border: 3px solid rgba(186, 144, 198, 0.2);
        border-top-color: #BA90C6;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      `;
      const text = this.overlay.querySelector('.loading-text');
      text.style.cssText = `
        font-size: 14px;
        color: var(--text-secondary);
      `;
      document.body.appendChild(this.overlay);

      if (!document.querySelector('#loading-styles')) {
        const style = document.createElement('style');
        style.id = 'loading-styles';
        style.textContent = `
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `;
        document.head.appendChild(style);
      }
    }
    this.overlay.querySelector('.loading-text').textContent = message;
  }

  hide() {
    this.loadingCount = Math.max(0, this.loadingCount - 1);
    if (this.loadingCount === 0 && this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }

  updateMessage(message) {
    if (this.overlay) {
      this.overlay.querySelector('.loading-text').textContent = message;
    }
  }
}

// ==================== 工具函数 ====================
const Utils = {
  debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  throttle(func, limit = 100) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  formatDate(date) {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return d.toLocaleDateString('zh-CN');
  },

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  async loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  },

  getFileFromInput(input) {
    if (input.files && input.files[0]) {
      return input.files[0];
    }
    return null;
  },

  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};

// ==================== 全局实例 ====================
const eventBus = new EventBus();
const store = new Store();
const router = new Router();
const Toast = new ToastManager();
const Modal = new ModalManager();
const Loading = new LoadingManager();

// ==================== 页面初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
  Toast.init();

  const pageName = window.location.pathname.split('/').pop().replace('.html', '') || 'welcome';
  router.setCurrentPage(pageName);
});

// ==================== 导出 ====================
window.NailApp = {
  eventBus,
  store,
  router,
  Toast,
  Modal,
  Loading,
  Utils
};
