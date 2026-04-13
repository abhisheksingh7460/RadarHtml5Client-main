import * as utils from '../utils/utils.js';

class UTree extends HTMLElement {
    
    constructor() {
        super();
    }

    connectedCallback() {
        this._load();
    }
    
    async _load() {
        this.innerHTML = `<div class="tree-container" style="padding: 16px;">Loading ontology...</div>`;
        
        const headers = utils.getAuthHeaders();

        try {
            let url = appConfig.baseUrl + 'ontology/concepts/root';
            
            try {
                let response = await utils.getJson(url, { headers });
                this._renderData(response);
            } catch(e) {
                let fallbackUrl = appConfig.baseUrl + 'ontology/concepts/?showdescendants=true';
                let response = await utils.getJson(fallbackUrl, { headers });
                this._renderData(response);
            }
        } catch (err) {
            console.error(err);
            this.innerHTML = `<div class="tree-container" style="color:#e24e4e; padding: 16px;">Failed to load data.</div>`;
        }
    }
    
    _renderData(data) {
        this.innerHTML = '';
        const container = utils.$create('div', 'tree-container');
        
        let items = Array.isArray(data) ? data : (data.children ? data.children : [data]);
        
        let rootList = this._createTreeList(items, true);
        container.appendChild(rootList);
        this.appendChild(container);
    }

    _createTreeList(items, isRoot) {
        const ul = utils.$create('ul', 'tree-list');
        
        items.forEach(item => {
            const li = utils.$create('li', 'tree-node-wrapper');
            const nodeDiv = utils.$create('div', 'tree-node');
            
            const hasChildren = item.hasChildren !== false;
            
            let caret = utils.$create('i', 'caret fas fa-caret-right');
            if (!hasChildren) {
                caret.className = 'caret hidden';
            }
            nodeDiv.appendChild(caret);
            
            let icon = utils.$create('i', 'node-icon');
            if (isRoot) {
                icon.className = 'node-icon fas fa-table'; 
            } else if (!hasChildren) {
                icon.className = 'node-icon fas fa-minus red-icon'; 
            } else {
                icon.className = 'node-icon fas fa-folder'; 
            }
            nodeDiv.appendChild(icon);
            
            let label = utils.$create('span', 'node-label');
            label.textContent = item.label || item.name || 'Unnamed Node';
            nodeDiv.appendChild(label);
            
            let countSpan = utils.$create('span', 'node-count');
            if (item.recordCount !== undefined || item.count !== undefined) {
                countSpan.textContent = `(${(item.recordCount || item.count).toLocaleString()})`;
            }
            nodeDiv.appendChild(countSpan);
            
            li.appendChild(nodeDiv);
            
            let childrenContainer = null;
            if (item.children && item.children.length > 0) {
                childrenContainer = this._createTreeList(item.children, false);
                childrenContainer.style.display = 'none';
                li.appendChild(childrenContainer);
            }
            
            nodeDiv.addEventListener('click', async (e) => {
                e.stopPropagation();
                
                let allNodes = this.querySelectorAll('.tree-node');
                allNodes.forEach(n => n.classList.remove('selected'));
                nodeDiv.classList.add('selected');
                
                if (hasChildren) {
                    let isOpen = caret.classList.contains('open');
                    if (isOpen) {
                        caret.classList.remove('open');
                        if (childrenContainer) childrenContainer.style.display = 'none';
                    } else {
                        caret.classList.add('open');
                        
                        if (!childrenContainer) {
                            caret.className = 'caret fas fa-spinner fa-spin';
                            try {
                                const headers = utils.getAuthHeaders();
                                let url = appConfig.baseUrl + 'ontology/concepts/' + item.id + '?showdescendants=true';
                                let response = await utils.getJson(url, { headers });
                                
                                let newItems = Array.isArray(response) ? response : (response.children || []);
                                childrenContainer = this._createTreeList(newItems, false);
                                li.appendChild(childrenContainer);
                            } catch(err) {
                                console.error('Failed to fetch children for node', item.id, err);
                            }
                            caret.className = 'caret fas fa-caret-right open'; 
                        }
                        
                        if (childrenContainer) childrenContainer.style.display = 'block';
                    }
                }
            });

            ul.appendChild(li);
        });
        
        return ul;
    }
}
window.customElements.define('u-tree', UTree);