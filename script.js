// --- Constants & Config ---
const STORAGE_KEY = 'vivalar_db_vanilla_v1';
const AUTH_KEY = 'vivalar_auth_vanilla_v1';

const CONDITIONS = ['Excelente', 'Bom', 'Regular', 'Ruim', 'Em Reforma'];

const SEED_DATA = {
    categories: [
        { id: 'c1', name: 'Corporativo', description: 'Escritórios e lajes corporativas' },
        { id: 'c2', name: 'Industrial', description: 'Galpões e centros logísticos' },
        { id: 'c3', name: 'Residencial', description: 'Casas e apartamentos de alto padrão' },
        { id: 'c4', name: 'Terreno', description: 'Áreas para incorporação' },
    ],
    properties: [
        {
            id: 'p1',
            name: 'Edifício Matriz VivaLar',
            address: 'Av. Faria Lima, 4500, São Paulo - SP',
            condition: 'Excelente',
            marketValue: 85500000.00,
            categoryId: 'c1',
            dateUpdated: new Date().toISOString(),
        },
        {
            id: 'p2',
            name: 'Centro Logístico Barueri',
            address: 'Rodovia Castelo Branco, km 30, Barueri - SP',
            condition: 'Bom',
            marketValue: 42000000.00,
            categoryId: 'c2',
            dateUpdated: new Date().toISOString(),
        },
        {
            id: 'p3',
            name: 'Solar de Petrópolis',
            address: 'Rua do Imperador, 45, Petrópolis - RJ',
            condition: 'Em Reforma',
            marketValue: 3800000.00,
            categoryId: 'c3',
            dateUpdated: new Date().toISOString(),
        },
        {
            id: 'p4',
            name: 'Terreno Anexo Jardins',
            address: 'Rua Augusta, 2000, São Paulo - SP',
            condition: 'Regular',
            marketValue: 12500000.00,
            categoryId: 'c4',
            dateUpdated: new Date().toISOString(),
        }
    ]
};

// --- App State ---
const App = {
    user: JSON.parse(localStorage.getItem(AUTH_KEY)) || null,
    data: JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED_DATA,
    view: 'dashboard', // dashboard, properties, settings
    modalOpen: false,
    editingItem: null,
    searchTerm: '',
    mobileMenuOpen: false,
    charts: {} // Store chart instances to destroy them before re-rendering
};

// --- Namespace for Global Access (HTML onclick events) ---
window.VivaLar = {
    login: (email) => {
        if (!email) return;
        App.user = {
            email,
            name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
        };
        saveAuth();
        render();
    },

    logout: () => {
        App.user = null;
        App.view = 'dashboard';
        saveAuth();
        render();
    },

    navigate: (view) => {
        App.view = view;
        App.mobileMenuOpen = false;
        App.searchTerm = '';
        render();
    },

    toggleMobileMenu: () => {
        App.mobileMenuOpen = !App.mobileMenuOpen;
        render();
    },

    openPropertyModal: (id = null) => {
        if (id) {
            App.editingItem = App.data.properties.find(p => p.id === id);
        } else {
            App.editingItem = null;
        }
        App.modalOpen = true;
        render();
    },

    closePropertyModal: () => {
        App.modalOpen = false;
        App.editingItem = null;
        render();
    },

    saveProperty: (event) => {
        event.preventDefault();
        const formData = new FormData(event.target);
        const values = Object.fromEntries(formData);
        
        // Convert number
        values.marketValue = parseFloat(values.marketValue);

        if (App.editingItem) {
            App.data.properties = App.data.properties.map(p => 
                p.id === App.editingItem.id ? { ...p, ...values, dateUpdated: new Date().toISOString() } : p
            );
        } else {
            const newProperty = {
                id: generateId(),
                ...values,
                dateUpdated: new Date().toISOString()
            };
            App.data.properties.push(newProperty);
        }
        
        saveData();
        VivaLar.closePropertyModal();
    },

    deleteProperty: (id) => {
        if (confirm('Tem certeza que deseja excluir este imóvel?')) {
            App.data.properties = App.data.properties.filter(p => p.id !== id);
            saveData();
            render();
        }
    },

    setSearchTerm: (term) => {
        App.searchTerm = term;
        render();
    },

    addCategory: (event) => {
        event.preventDefault();
        const formData = new FormData(event.target);
        const name = formData.get('name');
        const description = formData.get('description');
        
        if (name) {
            App.data.categories.push({ id: generateId(), name, description });
            saveData();
            render();
        }
    },

    deleteCategory: (id) => {
        if (App.data.properties.some(p => p.categoryId === id)) {
            alert('Não é possível excluir: Existem imóveis vinculados a este tipo.');
            return;
        }
        if (confirm('Excluir este tipo de imóvel?')) {
            App.data.categories = App.data.categories.filter(c => c.id !== id);
            saveData();
            render();
        }
    }
};

// --- Helpers ---
const generateId = () => Math.random().toString(36).substr(2, 9);

const saveData = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(App.data));

const saveAuth = () => {
    if (App.user) {
        localStorage.setItem(AUTH_KEY, JSON.stringify(App.user));
    } else {
        localStorage.removeItem(AUTH_KEY);
    }
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0
    }).format(value);
};

// --- Component Views (Template Strings) ---

const LoginView = () => `
    <div class="min-h-screen bg-stone-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
        <div class="absolute inset-0 z-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center grayscale blur-sm"></div>
        <div class="absolute inset-0 z-10 bg-gradient-to-t from-stone-950 via-stone-950/90 to-transparent"></div>

        <div class="relative z-20 w-full max-w-md bg-stone-900/80 backdrop-blur-md border border-stone-800 p-8 rounded-2xl shadow-2xl animate-fade-in">
            <div class="text-center mb-8">
                <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-stone-800 text-emerald-600 mb-4 shadow-lg border border-stone-700">
                    <i data-lucide="home" class="w-8 h-8"></i>
                </div>
                <h1 class="text-3xl font-serif font-bold text-stone-100 mb-2">VivaLar</h1>
                <p class="text-stone-500 text-sm uppercase tracking-widest">Gestão de Patrimônio Imobiliário</p>
            </div>

            <form onsubmit="event.preventDefault(); VivaLar.login(this.email.value)" class="space-y-5">
                <div>
                    <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">Email Corporativo</label>
                    <input name="email" type="email" required placeholder="admin@vivalar.com"
                        class="w-full bg-stone-950 border border-stone-800 text-stone-200 px-4 py-3 rounded-lg focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none transition-all placeholder-stone-700">
                </div>
                <div>
                    <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">Senha</label>
                    <input name="password" type="password" required placeholder="••••••••"
                        class="w-full bg-stone-950 border border-stone-800 text-stone-200 px-4 py-3 rounded-lg focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none transition-all placeholder-stone-700">
                </div>

                <button type="submit"
                    class="w-full bg-emerald-900 hover:bg-emerald-800 text-emerald-50 font-medium py-3 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group border border-emerald-800/50">
                    Acessar Sistema
                    <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-1 transition-transform"></i>
                </button>
            </form>
            <p class="mt-8 text-center text-xs text-stone-600">© 2024 VivaLar Enterprise.</p>
        </div>
    </div>
`;

const Sidebar = () => `
    <aside class="fixed inset-y-0 left-0 z-40 w-64 bg-stone-900 border-r border-stone-800 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${App.mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}">
        <div class="h-full flex flex-col">
            <div class="p-8 hidden md:flex items-center gap-3 text-emerald-600 mb-6">
                <i data-lucide="home" class="w-8 h-8"></i>
                <h1 class="font-serif text-2xl font-bold text-stone-100 tracking-wide">VivaLar</h1>
            </div>

            <nav class="flex-1 px-4 space-y-2 mt-4 md:mt-0">
                ${[
                    { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
                    { id: 'properties', label: 'Imóveis', icon: 'building-2' },
                    { id: 'settings', label: 'Configurações', icon: 'settings' }
                ].map(item => `
                    <button onclick="VivaLar.navigate('${item.id}')"
                        class="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${App.view === item.id ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-900/50' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'}">
                        <i data-lucide="${item.icon}" class="w-5 h-5 ${App.view === item.id ? 'text-emerald-400' : 'text-stone-500 group-hover:text-stone-300'}"></i>
                        <span class="font-medium">${item.label}</span>
                    </button>
                `).join('')}
            </nav>

            <div class="p-4 border-t border-stone-800">
                <div class="flex items-center gap-3 px-4 py-3 mb-2">
                    <div class="h-8 w-8 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 font-serif font-bold border border-stone-700">
                        ${App.user.name.charAt(0)}
                    </div>
                    <div class="flex-1 overflow-hidden">
                        <p class="text-sm font-medium text-stone-200 truncate">${App.user.name}</p>
                        <p class="text-xs text-stone-500 truncate">${App.user.email}</p>
                    </div>
                </div>
                <button onclick="VivaLar.logout()" class="w-full flex items-center gap-3 px-4 py-2 text-sm text-stone-500 hover:text-red-400 hover:bg-red-950/20 rounded-lg transition-colors">
                    <i data-lucide="log-out" class="w-4 h-4"></i>
                    Sair
                </button>
            </div>
        </div>
    </aside>
    ${App.mobileMenuOpen ? `<div onclick="VivaLar.toggleMobileMenu()" class="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"></div>` : ''}
`;

const StatCard = (title, value, icon, trend, isCurrency = false) => `
    <div class="bg-stone-900 border border-stone-800 p-6 rounded-xl shadow-lg hover:border-stone-700 transition-colors animate-fade-in">
        <div class="flex justify-between items-start mb-4">
            <div>
                <p class="text-stone-500 text-sm font-medium uppercase tracking-wider">${title}</p>
                <h4 class="text-2xl font-serif font-bold mt-1 ${isCurrency ? 'text-emerald-500' : 'text-stone-100'}">${value}</h4>
            </div>
            <div class="p-2 bg-stone-800 rounded-lg text-emerald-600">
                <i data-lucide="${icon}" class="w-5 h-5"></i>
            </div>
        </div>
        <div class="text-xs text-stone-500 flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            ${trend}
        </div>
    </div>
`;

const DashboardView = () => {
    const totalProperties = App.data.properties.length;
    const totalValue = App.data.properties.reduce((acc, curr) => acc + curr.marketValue, 0);
    const activeCategories = App.data.categories.length;
    const avgValue = totalProperties > 0 ? totalValue / totalProperties : 0;

    return `
        <div class="space-y-8 animate-fade-in pb-10">
            <div>
                <h2 class="text-3xl font-serif text-stone-100 mb-2">Visão Geral</h2>
                <p class="text-stone-500">Acompanhamento e inteligência de patrimônio imobiliário.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                ${StatCard('Total de Imóveis', totalProperties, 'building-2', 'Portfólio Ativo')}
                ${StatCard('Valor Total', formatCurrency(totalValue), 'wallet', 'Valor de Mercado', true)}
                ${StatCard('Ticket Médio', formatCurrency(avgValue), 'activity', 'Por Imóvel', true)}
                ${StatCard('Categorias', activeCategories, 'map-pin', 'Tipos Ativos')}
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <!-- Value by Category Chart -->
                <div class="bg-stone-900 border border-stone-800 rounded-xl p-6 shadow-xl flex flex-col h-[450px]">
                    <h3 class="text-lg font-serif text-stone-200 mb-6">Valor por Tipo de Imóvel</h3>
                    <div class="flex-1 w-full relative">
                        <canvas id="categoryChart"></canvas>
                    </div>
                </div>

                <!-- Condition Chart -->
                <div class="bg-stone-900 border border-stone-800 rounded-xl p-6 shadow-xl flex flex-col h-[450px]">
                    <h3 class="text-lg font-serif text-stone-200 mb-6">Estado de Conservação</h3>
                    <div class="flex-1 w-full relative">
                        <canvas id="conditionChart"></canvas>
                    </div>
                </div>
            </div>
        </div>
    `;
};

const PropertiesView = () => {
    const filtered = App.data.properties.filter(p => 
        p.name.toLowerCase().includes(App.searchTerm.toLowerCase()) || 
        p.address.toLowerCase().includes(App.searchTerm.toLowerCase())
    );

    const getConditionClass = (c) => {
        if (c === 'Excelente') return 'bg-emerald-900/30 text-emerald-400 border-emerald-900';
        if (c === 'Bom') return 'bg-blue-900/30 text-blue-400 border-blue-900';
        if (c === 'Ruim') return 'bg-red-900/30 text-red-400 border-red-900';
        return 'bg-stone-800 text-stone-400 border-stone-700';
    };

    const getCategoryName = (id) => App.data.categories.find(c => c.id === id)?.name || 'N/A';

    return `
        <div class="animate-fade-in space-y-6 pb-20">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 class="text-3xl font-serif text-stone-100">Imóveis Corporativos</h2>
                    <p class="text-stone-500 mt-1">Gestão detalhada do patrimônio físico.</p>
                </div>
                <button onclick="VivaLar.openPropertyModal()" class="bg-emerald-800 hover:bg-emerald-700 text-emerald-50 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-emerald-900/20">
                    <i data-lucide="plus" class="w-4 h-4"></i> Novo Imóvel
                </button>
            </div>

            <div class="bg-stone-900 p-4 rounded-lg border border-stone-800 flex items-center gap-3 focus-within:border-emerald-800/50 transition-colors">
                <i data-lucide="search" class="text-stone-500 w-5 h-5"></i>
                <input type="text" placeholder="Buscar por nome ou endereço..." 
                    value="${App.searchTerm}"
                    oninput="VivaLar.setSearchTerm(this.value)"
                    autofocus
                    class="bg-transparent border-none focus:ring-0 text-stone-200 placeholder-stone-600 flex-1 outline-none">
            </div>

            <div class="bg-stone-900 rounded-xl border border-stone-800 shadow-xl overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-stone-300">
                        <thead class="bg-stone-950 text-stone-500 uppercase text-xs font-medium border-b border-stone-800">
                            <tr>
                                <th class="px-6 py-4">Identificação</th>
                                <th class="px-6 py-4">Localização</th>
                                <th class="px-6 py-4">Tipo</th>
                                <th class="px-6 py-4">Conservação</th>
                                <th class="px-6 py-4 text-right">Valor</th>
                                <th class="px-6 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-stone-800">
                            ${filtered.map(item => `
                                <tr class="hover:bg-stone-800/30 transition-colors">
                                    <td class="px-6 py-4">
                                        <div class="flex items-center gap-3">
                                            <div class="p-2 bg-stone-800 rounded text-stone-400"><i data-lucide="home" class="w-4 h-4"></i></div>
                                            <span class="font-medium text-stone-200">${item.name}</span>
                                        </div>
                                    </td>
                                    <td class="px-6 py-4 text-stone-400 text-sm">${item.address}</td>
                                    <td class="px-6 py-4"><span class="bg-stone-800 text-stone-300 px-2 py-1 rounded text-xs border border-stone-700">${getCategoryName(item.categoryId)}</span></td>
                                    <td class="px-6 py-4"><span class="px-2 py-1 rounded-full text-xs border ${getConditionClass(item.condition)}">${item.condition}</span></td>
                                    <td class="px-6 py-4 text-right font-serif text-emerald-500 font-medium">${formatCurrency(item.marketValue)}</td>
                                    <td class="px-6 py-4 text-right">
                                        <div class="flex justify-end gap-2">
                                            <button onclick="VivaLar.openPropertyModal('${item.id}')" class="p-2 hover:bg-stone-800 rounded text-stone-500 hover:text-emerald-500 transition-colors">
                                                <i data-lucide="edit-2" class="w-4 h-4"></i>
                                            </button>
                                            <button onclick="VivaLar.deleteProperty('${item.id}')" class="p-2 hover:bg-stone-800 rounded text-stone-500 hover:text-red-500 transition-colors">
                                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                            ${filtered.length === 0 ? '<tr><td colspan="6" class="px-6 py-12 text-center text-stone-500">Nenhum imóvel encontrado.</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
            ${Modal()}
        </div>
    `;
};

const Modal = () => {
    if (!App.modalOpen) return '';
    const isEdit = !!App.editingItem;
    const item = App.editingItem || { name: '', address: '', condition: 'Bom', marketValue: 0, categoryId: App.data.categories[0]?.id || '' };
    
    return `
        <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div class="bg-stone-900 rounded-xl border border-stone-800 w-full max-w-lg shadow-2xl overflow-hidden">
                <div class="p-6 border-b border-stone-800 flex justify-between items-center">
                    <h3 class="text-xl font-serif text-stone-100">${isEdit ? 'Editar Imóvel' : 'Novo Imóvel'}</h3>
                    <button onclick="VivaLar.closePropertyModal()" class="text-stone-500 hover:text-stone-300">
                        <i data-lucide="x" class="w-6 h-6"></i>
                    </button>
                </div>
                <form onsubmit="VivaLar.saveProperty(event)" class="p-6 space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-stone-400 mb-1">Nome / Identificação</label>
                        <input name="name" type="text" required value="${item.name}"
                            class="w-full bg-stone-950 border border-stone-800 rounded-lg px-4 py-2 text-stone-200 focus:ring-1 focus:ring-emerald-600 outline-none">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-stone-400 mb-1">Endereço</label>
                        <input name="address" type="text" required value="${item.address}"
                            class="w-full bg-stone-950 border border-stone-800 rounded-lg px-4 py-2 text-stone-200 focus:ring-1 focus:ring-emerald-600 outline-none">
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-stone-400 mb-1">Tipo</label>
                            <select name="categoryId" required class="w-full bg-stone-950 border border-stone-800 rounded-lg px-4 py-2 text-stone-200 focus:ring-1 focus:ring-emerald-600 outline-none">
                                ${App.data.categories.map(c => `<option value="${c.id}" ${c.id === item.categoryId ? 'selected' : ''}>${c.name}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-stone-400 mb-1">Estado</label>
                            <select name="condition" class="w-full bg-stone-950 border border-stone-800 rounded-lg px-4 py-2 text-stone-200 focus:ring-1 focus:ring-emerald-600 outline-none">
                                ${CONDITIONS.map(c => `<option value="${c}" ${c === item.condition ? 'selected' : ''}>${c}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-stone-400 mb-1">Valor de Mercado (R$)</label>
                        <input name="marketValue" type="number" step="0.01" required value="${item.marketValue}"
                            class="w-full bg-stone-950 border border-stone-800 rounded-lg px-4 py-2 text-stone-200 focus:ring-1 focus:ring-emerald-600 outline-none">
                    </div>
                    <div class="pt-4 flex justify-end gap-3">
                        <button type="button" onclick="VivaLar.closePropertyModal()" class="px-4 py-2 text-stone-400 hover:bg-stone-800 rounded-lg transition-colors">Cancelar</button>
                        <button type="submit" class="bg-emerald-800 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-emerald-900/20">Salvar</button>
                    </div>
                </form>
            </div>
        </div>
    `;
};

const SettingsView = () => `
    <div class="animate-fade-in space-y-8">
        <div>
            <h2 class="text-3xl font-serif text-stone-100">Configurações</h2>
            <p class="text-stone-500 mt-1">Gerenciamento de tipos e categorias.</p>
        </div>

        <div class="bg-stone-900 border border-stone-800 rounded-xl shadow-lg p-6 max-w-2xl">
            <div class="flex items-center gap-2 mb-6 text-emerald-600">
                <i data-lucide="tag" class="w-5 h-5"></i>
                <h3 class="text-xl font-serif text-stone-200">Tipos de Imóvel</h3>
            </div>

            <form onsubmit="VivaLar.addCategory(event)" class="mb-6 flex gap-2">
                <input name="name" type="text" placeholder="Nome (Ex: Comercial)" required class="flex-1 bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-stone-200 text-sm focus:ring-1 focus:ring-emerald-600 outline-none">
                <input name="description" type="text" placeholder="Descrição" class="flex-1 bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-stone-200 text-sm focus:ring-1 focus:ring-emerald-600 outline-none hidden md:block">
                <button type="submit" class="bg-stone-800 hover:bg-emerald-900 text-emerald-500 hover:text-emerald-400 p-2 rounded-lg transition-colors border border-stone-700">
                    <i data-lucide="plus" class="w-5 h-5"></i>
                </button>
            </form>

            <div class="space-y-2">
                ${App.data.categories.map(cat => `
                    <div class="flex justify-between items-center p-3 bg-stone-950/50 rounded-lg border border-stone-800/50 group hover:border-stone-700 transition-colors">
                        <div>
                            <p class="font-medium text-stone-300">${cat.name}</p>
                            ${cat.description ? `<p class="text-xs text-stone-600">${cat.description}</p>` : ''}
                        </div>
                        <button onclick="VivaLar.deleteCategory('${cat.id}')" class="text-stone-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-stone-900 rounded">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                `).join('')}
            </div>
        </div>
    </div>
`;

// --- Chart Initialization (Chart.js) ---
const initCharts = () => {
    // Destroy existing charts
    if (App.charts.category) App.charts.category.destroy();
    if (App.charts.condition) App.charts.condition.destroy();

    // Chart Global Defaults
    Chart.defaults.color = '#a8a29e';
    Chart.defaults.borderColor = '#44403c';
    Chart.defaults.font.family = "'Inter', sans-serif";

    // Data Prep
    const categoryValues = App.data.categories.map(cat => ({
        name: cat.name,
        value: App.data.properties.filter(p => p.categoryId === cat.id).reduce((acc, curr) => acc + curr.marketValue, 0)
    })).filter(i => i.value > 0);

    const conditionsCount = App.data.properties.reduce((acc, curr) => {
        acc[curr.condition] = (acc[curr.condition] || 0) + 1;
        return acc;
    }, {});

    // Category Chart
    const ctxCat = document.getElementById('categoryChart')?.getContext('2d');
    if (ctxCat) {
        App.charts.category = new Chart(ctxCat, {
            type: 'bar',
            data: {
                labels: categoryValues.map(i => i.name),
                datasets: [{
                    label: 'Valor de Mercado',
                    data: categoryValues.map(i => i.value),
                    backgroundColor: '#059669',
                    borderRadius: 4,
                    barThickness: 24,
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#1c1917',
                        borderColor: '#44403c',
                        borderWidth: 1,
                        callbacks: { label: (c) => formatCurrency(c.raw) }
                    }
                },
                scales: {
                    x: { display: false, grid: { display: false } },
                    y: { grid: { display: false } }
                }
            }
        });
    }

    // Condition Chart
    const ctxCond = document.getElementById('conditionChart')?.getContext('2d');
    if (ctxCond) {
        const condColors = {
            'Excelente': '#10b981',
            'Bom': '#3b82f6',
            'Regular': '#f59e0b',
            'Ruim': '#ef4444',
            'Em Reforma': '#8b5cf6'
        };
        const labels = Object.keys(conditionsCount);
        App.charts.condition = new Chart(ctxCond, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: Object.values(conditionsCount),
                    backgroundColor: labels.map(l => condColors[l] || '#78716c'),
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { padding: 20, usePointStyle: true }
                    },
                    tooltip: {
                        backgroundColor: '#1c1917',
                        borderColor: '#44403c',
                        borderWidth: 1
                    }
                }
            }
        });
    }
};

// --- Main Render Function ---
const render = () => {
    const app = document.getElementById('app');
    
    if (!App.user) {
        app.innerHTML = LoginView();
    } else {
        let content = '';
        switch (App.view) {
            case 'dashboard': content = DashboardView(); break;
            case 'properties': content = PropertiesView(); break;
            case 'settings': content = SettingsView(); break;
            default: content = DashboardView();
        }

        app.innerHTML = `
            <div class="min-h-screen flex flex-col md:flex-row font-sans">
                <!-- Mobile Header -->
                <div class="md:hidden bg-stone-900 border-b border-stone-800 p-4 flex justify-between items-center sticky top-0 z-50">
                    <div class="flex items-center gap-2 text-emerald-600">
                        <i data-lucide="home" class="w-6 h-6"></i>
                        <span class="font-serif text-xl font-bold text-stone-100">VivaLar</span>
                    </div>
                    <button onclick="VivaLar.toggleMobileMenu()" class="text-stone-400 hover:text-white">
                        <i data-lucide="${App.mobileMenuOpen ? 'x' : 'menu'}" class="w-6 h-6"></i>
                    </button>
                </div>

                ${Sidebar()}
                
                <main class="flex-1 overflow-y-auto bg-stone-950 h-[calc(100vh-64px)] md:h-screen">
                    <div class="max-w-7xl mx-auto p-4 md:p-8">
                        ${content}
                    </div>
                </main>
            </div>
        `;
        
        // Post-render effects
        if (App.view === 'dashboard') initCharts();
        
        // Focus search if open (simple heuristic)
        if (App.searchTerm && document.querySelector('input[type="text"]')) {
           const input = document.querySelector('input[type="text"]');
           input.focus();
           input.setSelectionRange(input.value.length, input.value.length);
        }
    }
    
    // Initialize Icons
    lucide.createIcons();
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    render();
});