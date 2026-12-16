class Page404 {
  constructor(rootSelector, dataUrl) {
    this.root = document.querySelector(rootSelector);
    this.dataUrl = dataUrl;
  }

  async init() {
    if (!this.root) return;

    const data = await this.fetchData();
    if (!data) return;

    this.render(data);
  }

  async fetchData() {
    try {
      const response = await fetch(this.dataUrl, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error carregant 404.json:', error);
      return null;
    }
  }

  render(data) {
    if (data.title) {
      document.title = data.title;
    }

    this.setText('eyebrow', data.eyebrow);
    this.setText('status', data.status);
    this.setText('heading', data.heading);
    this.setText('description', data.description);
    this.renderActions(Array.isArray(data.actions) ? data.actions : []);
  }

  setText(field, value) {
    const el = this.root.querySelector(`[data-field="${field}"]`);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  }

  renderActions(actions) {
    const container = this.root.querySelector('[data-field="actions"]');
    if (!container) return;

    container.replaceChildren();

    for (const action of actions) {
      const link = document.createElement('a');
      link.href = action.href;
      link.textContent = action.label;
      link.className = `btn ${action.variant === 'secondary' ? 'btn-secondary' : 'btn-primary'}`;

      if (action.external) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }

      container.appendChild(link);
    }
  }
}

const page404 = new Page404('[data-404-root]', './js/json/404.json');
page404.init();