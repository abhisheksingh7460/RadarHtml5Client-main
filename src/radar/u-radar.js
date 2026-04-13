
import * as utils from '../utils/utils.js';
import './u-tree.js';

class URadar extends HTMLElement {
    constructor() {
        super();
    }

    connectedCallback() {
        this._load();
        this._initResizer();
        this._loadRecordsets();
    }

    _load() {
        this.innerHTML = `
            <div class="radar-layout">
                <!-- Left Top Header -->
                <header class="panel-header left-header">
                    <div class="repo-title">
                        <i class="fa-solid fa-layer-group"></i>
                        <span>REPOSITORY</span>
                    </div>
                    <div class="left-header-tools">
                        <button class="icon-btn" title="Table View"><i class="fa-solid fa-table-list"></i></button>
                        <button class="icon-btn" title="New Folder"><i class="fa-solid fa-folder-plus"></i></button>
                        <button class="icon-btn" title="Grid View"><i class="fa-solid fa-table-cells-large"></i></button>
                        <div class="active-tab">
                            <i class="fa-solid fa-diagram-project"></i>
                        </div>
                    </div>
                </header>

                <!-- Draggable Resizer (Spans full height) -->
                <div class="resizer"></div>

                <!-- Right Top Header -->
                <header class="panel-header right-header">
                    <div class="spacer"></div>
                    <div class="brand">
                        <span class="brand-company">Ubiquiti</span>
                        <span class="brand-product"> RADAR</span>
                    </div>
                    <div class="header-tools right-tools">
                        <button class="icon-btn" title="Settings"><i class="fa-solid fa-sliders"></i></button>
                        <button class="icon-btn" title="Fullscreen"><i class="fa-solid fa-expand"></i></button>
                        <button class="icon-btn" title="Notifications"><i class="fa-regular fa-bell"></i></button>
                        <button class="icon-btn" title="Help"><i class="fa-regular fa-lightbulb"></i></button>
                        <button class="icon-btn" title="User Profile"><i class="fa-regular fa-circle-user"></i></button>
                    </div>
                </header>

                <!-- Left Panel (Sidebar) -->
                <aside class="sidebar">
                    <div id="recordsets-sidebar-container"></div>
                </aside>

                <!-- Right Panel (Main Content Area) -->
                <main class="main-content">
                    <u-tree></u-tree>
                </main>
            </div>
        `;
        utils.$('#appContainer').style.display= '';
    }

    async _loadRecordsets() {
        const container = utils.$('#recordsets-sidebar-container', this);
        if (!container) return;

        container.innerHTML = `<div style="padding: 16px; color: #7f8b9e; font-size: 14px;">Loading repository...</div>`;
        
        const headers = utils.getAuthHeaders();
      

        try {
            let url = appConfig.baseUrl + 'repo/recordsets';
            let response = await utils.getJson(url, { headers });
            this._renderRecordsets(response, container);
        } catch (err) {
            console.error('Failed to load recordsets:', err);
            container.innerHTML = `<div style="color:#e24e4e; padding: 16px; font-size: 14px;">Failed to load data.</div>`;
        }
    }

    _renderRecordsets(data, container) {
        container.innerHTML = '';
        const wrapper = utils.$create('div', 'recordsets-wrapper');

        if (!Array.isArray(data) || data.length === 0) {
            wrapper.innerHTML = `<div style="padding: 16px; color: #7f8b9e; font-size: 13px;">No record sets found.</div>`;
            container.appendChild(wrapper);
            return;
        }

        const list = utils.$create('ul', 'recordsets-list');

        data.forEach(item => {
            const li = utils.$create('li', 'recordset-item-wrapper');
            const itemDiv = utils.$create('div', 'recordset-item');

            const icon = utils.$create('i', 'fas fa-table-list');
            itemDiv.appendChild(icon);

            const nameSpan = utils.$create('span', 'recordset-name');
            nameSpan.textContent = item.name || 'Unnamed Record Set';
            itemDiv.appendChild(nameSpan);

            if (item.recordCount !== undefined) {
                const countSpan = utils.$create('span', 'recordset-count');
                countSpan.textContent = `(${item.recordCount.toLocaleString()})`;
                itemDiv.appendChild(countSpan);
            }

            li.appendChild(itemDiv);
            list.appendChild(li);

            itemDiv.addEventListener('click', (e) => {
                e.stopPropagation();
                
                wrapper.querySelectorAll('.recordset-item').forEach(el => {
                    el.classList.remove('selected');
                });
                itemDiv.classList.add('selected');
                

            });
        });

        wrapper.appendChild(list);
        container.appendChild(wrapper);
        
    }

    _initResizer() {
        const resizer = utils.$('.resizer', this);
        const layout = utils.$('.radar-layout', this);
        let isDragging = false;

        resizer.addEventListener('mousedown', (e) => {
            isDragging = true;
            resizer.classList.add('dragging');
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';

            const onMouseMove = (e) => {
                if (!isDragging) return;
                console("alert")
                
                let newWidth = e.clientX;
                if (newWidth < 200) newWidth = 200;
                if (newWidth > window.innerWidth - 300) newWidth = window.innerWidth - 300;
                
                layout.style.setProperty('--sidebar-width', `${newWidth}px`);
                
                window.dispatchEvent(new Event('resize'));
            };

            const onMouseUp = () => {
                isDragging = false;
                resizer.classList.remove('dragging');
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
            };

            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
        });
    }
}
window.customElements.define('u-radar', URadar);

