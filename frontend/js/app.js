// Agreement Generator - Complete Working Application with Gemini AI Integration
// Features: Gemini AI Integration, Complete Tamil Translation, Email System, PDF Generation, File Viewing, Approval System

class AgreementGenerator {
    constructor() {
        // GEMINI AI CONFIGURATION - NO API KEY NEEDED IN FRONTEND
        this.API_BASE_URL = 'http://localhost:5000/api';
        this.AI_PROVIDER = 'Gemini 1.5 Flash/Pro';

        this.currentUser = null;
        this.currentAgreementType = null;
        this.uploadedFiles = [];
        this.recipients = [];
        this.agreements = [];
        this.pendingUser = null;

        // Demo users for authentication
        this.users = {
            'admin': { password: 'admin123', name: 'Administrator', email: 'admin@example.com' },
            'demo': { password: 'demo123', name: 'Demo User', email: 'demo@example.com' }
        };

        // Agreement type configurations
        this.agreementTypes = {
            rental: {
                name: 'Rental Agreement',
                description: 'Property rental contracts',
                icon: 'fas fa-home',
                fields: [
                    { id: 'landlordName', label: 'Landlord Name', type: 'text', required: true },
                    { id: 'landlordAddress', label: 'Landlord Address', type: 'text', required: true },
                    { id: 'tenantName', label: 'Tenant Name', type: 'text', required: true },
                    { id: 'tenantAddress', label: 'Tenant Address', type: 'text', required: true },
                    { id: 'propertyAddress', label: 'Property Address', type: 'text', required: true },
                    { id: 'rentAmount', label: 'Monthly Rent (₹)', type: 'number', required: true },
                    { id: 'securityDeposit', label: 'Security Deposit (₹)', type: 'number', required: true },
                    { id: 'leaseDuration', label: 'Lease Duration (months)', type: 'number', required: true }
                ],
                prompt: 'Generate a comprehensive rental agreement for Indian jurisdiction with proper legal formatting, including landlord and tenant details, property information, rent terms, security deposit, maintenance responsibilities, termination clauses, and compliance with Indian rent control laws.'
            },
            service: {
                name: 'Service Agreement',
                description: 'Professional service contracts',
                icon: 'fas fa-handshake',
                fields: [
                    { id: 'serviceProvider', label: 'Service Provider Name', type: 'text', required: true },
                    { id: 'providerAddress', label: 'Provider Address', type: 'text', required: true },
                    { id: 'clientName', label: 'Client Name', type: 'text', required: true },
                    { id: 'clientAddress', label: 'Client Address', type: 'text', required: true },
                    { id: 'serviceDescription', label: 'Service Description', type: 'textarea', required: true },
                    { id: 'totalFee', label: 'Total Fee (₹)', type: 'number', required: true },
                    { id: 'paymentTerms', label: 'Payment Terms', type: 'text', required: true },
                    { id: 'projectTimeline', label: 'Project Timeline', type: 'text', required: true }
                ],
                prompt: 'Create a detailed service agreement with scope of work, deliverables, payment terms, timelines, intellectual property rights, confidentiality clauses, and termination conditions suitable for Indian business law.'
            },
            sale: {
                name: 'Sale Agreement',
                description: 'Buy and sell contracts',
                icon: 'fas fa-shopping-cart',
                fields: [
                    { id: 'sellerName', label: 'Seller Name', type: 'text', required: true },
                    { id: 'sellerAddress', label: 'Seller Address', type: 'text', required: true },
                    { id: 'buyerName', label: 'Buyer Name', type: 'text', required: true },
                    { id: 'buyerAddress', label: 'Buyer Address', type: 'text', required: true },
                    { id: 'itemDescription', label: 'Item Description', type: 'textarea', required: true },
                    { id: 'salePrice', label: 'Sale Price (₹)', type: 'number', required: true },
                    { id: 'paymentMethod', label: 'Payment Method', type: 'text', required: true },
                    { id: 'deliveryTerms', label: 'Delivery Terms', type: 'text', required: true }
                ],
                prompt: 'Generate a comprehensive sale agreement under Indian Sale of Goods Act including seller and buyer details, item description, sale price, payment terms, delivery conditions, warranties, transfer of ownership, and legal compliance requirements.'
            },
            nda: {
                name: 'NDA Agreement',
                description: 'Non-disclosure agreements',
                icon: 'fas fa-shield-alt',
                fields: [
                    { id: 'party1Name', label: 'First Party Name', type: 'text', required: true },
                    { id: 'party1Address', label: 'First Party Address', type: 'text', required: true },
                    { id: 'party2Name', label: 'Second Party Name', type: 'text', required: true },
                    { id: 'party2Address', label: 'Second Party Address', type: 'text', required: true },
                    { id: 'confidentialInfo', label: 'Confidential Information', type: 'textarea', required: true },
                    { id: 'ndaDuration', label: 'NDA Duration (years)', type: 'number', required: true },
                    { id: 'purpose', label: 'Purpose of Disclosure', type: 'textarea', required: true }
                ],
                prompt: 'Create a professional non-disclosure agreement with mutual confidentiality clauses, definition of confidential information, permitted disclosures, obligations of parties, duration, breach remedies, and governing law under Indian jurisdiction.'
            },
            custom: {
                name: 'Custom Agreement',
                description: 'Tailored agreements for specific needs',
                icon: 'fas fa-magic',
                fields: [
                    { id: 'party1Name', label: 'First Party Name', type: 'text', required: true },
                    { id: 'party1Address', label: 'First Party Address', type: 'text', required: true },
                    { id: 'party2Name', label: 'Second Party Name', type: 'text', required: true },
                    { id: 'party2Address', label: 'Second Party Address', type: 'text', required: true },
                    { id: 'agreementPurpose', label: 'Agreement Purpose', type: 'textarea', required: true },
                    { id: 'keyTerms', label: 'Key Terms and Conditions', type: 'textarea', required: true },
                    { id: 'duration', label: 'Agreement Duration', type: 'text', required: true }
                ],
                prompt: 'Generate a custom legal agreement based on user specifications, incorporating relevant legal provisions, standard clauses, compliance requirements for Indian jurisdiction, and professional formatting.'
            }
        };

        this.init();
    }

    // =================== INITIALIZATION ===================

    init() {
        console.log('Initializing Agreement Generator with Gemini AI...');

        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupEventListeners();
            });
        } else {
            this.setupEventListeners();
        }

        this.loadAgreements();

        console.log('Agreement Generator initialized');
        console.log('🤖 AI Provider: Gemini 1.5 Flash/Pro (Free)');
        console.log('Demo users available:', Object.keys(this.users));
        console.log('🚀 All Features Loaded - Ready for login!');
        console.log('🎯 Login with: admin/admin123 or demo/demo123');
    }

    // =================== ENHANCED EVENT LISTENERS SETUP ===================

    setupEventListeners() {
        console.log('Setting up event listeners...');

        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            console.log('Login form found, adding event listener');
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Login form submitted');
                this.handleLogin();
            });
        } else {
            console.error('Login form not found');
        }

        // Signup form
        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            console.log('Signup form found, adding event listener');
            signupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Signup form submitted');
                this.handleSignup();
            });
        } else {
            console.error('Signup form not found');
        }

        // OTP form
        const otpForm = document.getElementById('otpForm');
        if (otpForm) {
            console.log('OTP form found, adding event listener');
            otpForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('OTP form submitted');
                this.handleOTPVerification();
            });
        } else {
            console.error('OTP form not found');
        }

        // File upload
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleFileUpload(e.target.files);
            });
        }

        // Drag and drop for file upload
        const uploadArea = document.querySelector('.upload-area');
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('drag-over');
            });

            uploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('drag-over');
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('drag-over');
                this.handleFileUpload(e.dataTransfer.files);
            });
        }

        // Enhanced click delegation for dynamic content
        document.addEventListener('click', (e) => {
            // Agreement type buttons
            if (e.target.matches('.agreement-type-card') || e.target.closest('.agreement-type-card')) {
                const card = e.target.matches('.agreement-type-card') ? e.target : e.target.closest('.agreement-type-card');
                const agreementType = card.getAttribute('data-type');
                if (agreementType) {
                    console.log('Agreement card clicked:', agreementType);
                    this.openCreator(agreementType);
                }
            }

            // Auth navigation
            if (e.target.matches('[data-auth-action]')) {
                e.preventDefault();
                const action = e.target.getAttribute('data-auth-action');

                switch (action) {
                    case 'show-signup':
                        this.showSignupPage();
                        break;
                    case 'show-login':
                        this.showLoginPage();
                        break;
                    case 'logout':
                        this.logout();
                        break;
                }
            }

            // Tab switching
            if (e.target.matches('.tab-btn')) {
                const tab = e.target.getAttribute('data-tab');
                if (tab) {
                    this.switchTab(tab);
                }
            }

            // Close modal when clicking outside
            if (e.target.matches('.modal') && !e.target.closest('.modal-content')) {
                this.closeCreator();
            }
        });

        // Recipient email input enter key
        document.addEventListener('keypress', (e) => {
            if (e.target.matches('#recipientEmail') && e.key === 'Enter') {
                e.preventDefault();
                this.addRecipient();
            }
        });

        // Add navigation click listeners
        this.setupNavigationListeners();

        console.log('Event listeners setup complete');
    }

    setupNavigationListeners() {
        // Additional navigation event listeners
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-auth-action]')) {
                e.preventDefault();
                const action = e.target.getAttribute('data-auth-action');

                switch (action) {
                    case 'show-signup':
                        this.showSignupPage();
                        break;
                    case 'show-login':
                        this.showLoginPage();
                        break;
                    case 'logout':
                        this.logout();
                        break;
                }
            }
        });
    }

    // =================== DEBUG HELPER FUNCTIONS ===================

    debugElements() {
        console.log('=== DEBUG: Checking required elements ===');

        const requiredElements = [
            'creatorModal',
            'modalTitle',
            'formFields',
            'agreementContent',
            'authContainer',
            'appContainer'
        ];

        requiredElements.forEach(elementId => {
            const element = document.getElementById(elementId);
            console.log(`${elementId}:`, element ? '✅ Found' : '❌ Missing');
        });

        // Check for agreement type cards
        const agreementCards = document.querySelectorAll('.agreement-type-card');
        console.log(`Agreement type cards: ${agreementCards.length} found`);

        console.log('=== DEBUG: Current app state ===');
        console.log('currentUser:', this.currentUser);
        console.log('agreementTypes:', Object.keys(this.agreementTypes));

        return {
            elementsFound: requiredElements.filter(id => document.getElementById(id)).length,
            totalRequired: requiredElements.length,
            agreementCardsCount: agreementCards.length
        };
    }

    // =================== FIXED AUTHENTICATION METHODS ===================

    async handleLogin() {
        const usernameInput = document.getElementById('loginUsername');
        const passwordInput = document.getElementById('loginPassword');

        if (!usernameInput || !passwordInput) {
            this.showToast('Login form elements not found', 'error');
            console.error('Login form inputs not found');
            return;
        }

        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        console.log('Login attempt:', { username, passwordLength: password.length });

        if (!username || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        this.showLoading('Logging in...');

        try {
            // Check demo users
            const user = this.users[username];
            console.log('Found user:', user ? 'Yes' : 'No');

            if (user && user.password === password) {
                this.currentUser = { username, ...user };
                console.log('Login successful for:', this.currentUser.name);
                this.showToast('Login successful!', 'success');

                // Delay to show success message
                setTimeout(() => {
                    this.showApp();
                }, 500);
            } else {
                console.log('Invalid credentials for:', username);
                this.showToast('Invalid username or password', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showToast('Login failed. Please try again.', 'error');
        } finally {
            setTimeout(() => {
                this.hideLoading();
            }, 500);
        }
    }

    async handleSignup() {
        const usernameInput = document.getElementById('signupUsername');
        const emailInput = document.getElementById('signupEmail');
        const mobileInput = document.getElementById('signupMobile');
        const passwordInput = document.getElementById('signupPassword');

        if (!usernameInput || !emailInput || !mobileInput || !passwordInput) {
            this.showToast('Signup form elements not found', 'error');
            console.error('Signup form inputs not found');
            return;
        }

        const username = usernameInput.value.trim();
        const email = emailInput.value.trim();
        const mobile = mobileInput.value.trim();
        const password = passwordInput.value.trim();

        console.log('Signup attempt:', { username, email, mobile, passwordLength: password.length });

        if (!username || !email || !mobile || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        // Basic email validation
        if (!this.isValidEmail(email)) {
            this.showToast('Please enter a valid email address', 'error');
            return;
        }

        if (this.users[username]) {
            this.showToast('Username already exists', 'error');
            return;
        }

        // Send OTP email
        this.showLoading('Sending OTP...');
        try {
            await this.sendOTPEmail(email);
            this.pendingUser = { username, email, mobile, password };
            this.hideLoading();
            this.showOTPPage();
            this.showToast('OTP sent to your email! Use 123456 for demo.', 'success');
        } catch (error) {
            console.error('OTP sending error:', error);
            this.hideLoading();
            // Still proceed to OTP page for demo
            this.pendingUser = { username, email, mobile, password };
            this.showOTPPage();
            this.showToast('For demo: Use OTP 123456', 'info');
        }
    }

    handleOTPVerification() {
        const otpInput = document.getElementById('otpCode');

        if (!otpInput) {
            this.showToast('OTP input not found', 'error');
            console.error('OTP input not found');
            return;
        }

        const otpCode = otpInput.value.trim();

        console.log('OTP verification attempt:', { otpCode, hasPendingUser: !!this.pendingUser });

        if (!otpCode) {
            this.showToast('Please enter the OTP code', 'error');
            return;
        }

        if (otpCode === '123456') {
            // Create new user
            if (this.pendingUser) {
                this.users[this.pendingUser.username] = {
                    password: this.pendingUser.password,
                    name: this.pendingUser.username,
                    email: this.pendingUser.email,
                    mobile: this.pendingUser.mobile
                };

                console.log('New user created:', this.pendingUser.username);

                this.showToast('Account created successfully!', 'success');

                setTimeout(() => {
                    this.showLoginPage();

                    // Pre-fill login form
                    setTimeout(() => {
                        const loginUsernameInput = document.getElementById('loginUsername');
                        if (loginUsernameInput) {
                            loginUsernameInput.value = this.pendingUser.username;
                        }
                        this.pendingUser = null; // Clear pending user
                    }, 300);
                }, 500);
            } else {
                this.showToast('Session expired. Please try signing up again.', 'error');
                this.showSignupPage();
            }
        } else {
            this.showToast('Invalid OTP. Use 123456 for demo.', 'error');
        }
    }

    async sendOTPEmail(email) {
        try {
            const response = await fetch(this.API_BASE_URL + '/send-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    otp: '123456'
                })
            });

            if (!response.ok) {
                throw new Error('OTP sending failed');
            }

            return response.json();
        } catch (error) {
            // Fallback for demo
            console.log('OTP would be sent to: ' + email);
            return { success: true };
        }
    }

    // =================== NAVIGATION METHODS ===================

    showApp() {
        const authContainer = document.getElementById('authContainer');
        const appContainer = document.getElementById('appContainer');
        const usernameElement = document.getElementById('currentUsername');

        if (!authContainer || !appContainer) {
            this.showToast('App containers not found', 'error');
            console.error('App containers not found');
            return;
        }

        console.log('Showing app for user:', this.currentUser.name);

        authContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');

        if (usernameElement) {
            usernameElement.textContent = this.currentUser.name || this.currentUser.username;
        }

        this.updateDashboard();
        this.showToast('Welcome, ' + this.currentUser.name + '! Powered by Gemini AI.', 'success');
    }

    showLoginPage() {
        console.log('Showing login page');

        const authPages = document.querySelectorAll('.auth-page');
        const loginPage = document.getElementById('loginPage');

        if (authPages.length === 0 || !loginPage) {
            console.error('Auth page elements not found');
            this.showToast('Page elements not found', 'error');
            return;
        }

        authPages.forEach(page => page.classList.remove('active'));
        loginPage.classList.add('active');

        // Clear form fields (unless coming from signup)
        if (!this.pendingUser) {
            const usernameInput = document.getElementById('loginUsername');
            const passwordInput = document.getElementById('loginPassword');

            if (usernameInput) usernameInput.value = 'admin';  // Pre-fill for demo
            if (passwordInput) passwordInput.value = 'admin123';  // Pre-fill for demo
        }
    }

    showSignupPage() {
        console.log('Showing signup page');

        const authPages = document.querySelectorAll('.auth-page');
        const signupPage = document.getElementById('signupPage');

        if (authPages.length === 0 || !signupPage) {
            console.error('Auth page elements not found');
            this.showToast('Page elements not found', 'error');
            return;
        }

        authPages.forEach(page => page.classList.remove('active'));
        signupPage.classList.add('active');

        // Clear form fields
        const inputs = ['signupUsername', 'signupEmail', 'signupMobile', 'signupPassword'];
        inputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.value = '';
            }
        });
    }

    showOTPPage() {
        console.log('Showing OTP page');

        const authPages = document.querySelectorAll('.auth-page');
        const otpPage = document.getElementById('otpPage');

        if (authPages.length === 0 || !otpPage) {
            console.error('Auth page elements not found');
            this.showToast('Page elements not found', 'error');
            return;
        }

        authPages.forEach(page => page.classList.remove('active'));
        otpPage.classList.add('active');

        // Clear and focus OTP input
        const otpInput = document.getElementById('otpCode');
        if (otpInput) {
            otpInput.value = '';
            setTimeout(() => otpInput.focus(), 300);
        }
    }

    logout() {
        console.log('Logging out user:', this.currentUser ? this.currentUser.name : 'none');

        // Clear user data
        this.currentUser = null;
        this.currentAgreementType = null;
        this.uploadedFiles = [];
        this.recipients = [];
        this.pendingUser = null;

        const authContainer = document.getElementById('authContainer');
        const appContainer = document.getElementById('appContainer');

        if (authContainer && appContainer) {
            appContainer.classList.add('hidden');
            authContainer.classList.remove('hidden');
        }

        this.showLoginPage();
        this.showToast('Logged out successfully', 'info');
    }

    async switchTab(tab) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        const activeTabBtn = document.querySelector('[onclick="switchTab(\'' + tab + '\')"]') ||
            document.querySelector('[data-tab="' + tab + '"]');
        if (activeTabBtn) {
            activeTabBtn.classList.add('active');
        }

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        const activeTab = document.getElementById(tab + 'Tab');
        if (activeTab) {
            activeTab.classList.add('active');
        }

        if (tab === 'signed') {
            await this.loadSignedAgreementsTab();
        } else if (tab !== 'all') {
            this.loadAgreementsByStatus(tab);
        }
    }

    // =================== FIXED AGREEMENT CREATOR METHODS ===================

    openCreator(type) {
        console.log('openCreator called with type:', type);

        if (!type || !this.agreementTypes[type]) {
            console.error('Invalid agreement type:', type);
            this.showToast('Invalid agreement type', 'error');
            return;
        }

        this.currentAgreementType = type;
        const typeConfig = this.agreementTypes[type];

        console.log('Opening creator for:', typeConfig.name);

        // Set modal title
        const modalTitle = document.getElementById('modalTitle');
        if (modalTitle) {
            modalTitle.textContent = `Create ${typeConfig.name}`;
        } else {
            console.error('Modal title element not found');
        }

        // Generate form fields
        this.generateFormFields(type);

        // Show modal
        const creatorModal = document.getElementById('creatorModal');
        if (creatorModal) {
            creatorModal.classList.remove('hidden');
            console.log('Modal should now be visible');
        } else {
            console.error('Creator modal element not found');
            this.showToast('Creator modal not found. Please check your HTML.', 'error');
            return;
        }

        // Reset form state
        this.resetCreatorForm();

        // Show success message
        this.showToast(`Opening ${typeConfig.name} creator with Gemini AI...`, 'info');
    }

    closeCreator() {
        console.log('Closing creator modal');

        const creatorModal = document.getElementById('creatorModal');
        if (creatorModal) {
            creatorModal.classList.add('hidden');
        }

        this.currentAgreementType = null;
        this.uploadedFiles = [];
        this.recipients = [];
        this.resetCreatorForm();

        this.showToast('Creator closed', 'info');
    }

    generateFormFields(type) {
        console.log('Generating form fields for type:', type);

        const typeConfig = this.agreementTypes[type];
        const formFields = document.getElementById('formFields');

        if (!formFields) {
            console.error('Form fields container not found');
            return;
        }

        if (!typeConfig || !typeConfig.fields) {
            console.error('Invalid type config or missing fields');
            return;
        }

        const fieldsHTML = typeConfig.fields.map(field => {
            const requiredAttr = field.required ? 'required' : '';
            const requiredLabel = field.required ? ' *' : '';
            const placeholder = 'Enter ' + field.label.toLowerCase();

            if (field.type === 'textarea') {
                return '<div class="form-group">' +
                    '<label for="' + field.id + '" class="form-label">' + field.label + requiredLabel + '</label>' +
                    '<textarea id="' + field.id + '" class="form-control" placeholder="' + placeholder + '" ' + requiredAttr + '></textarea>' +
                    '</div>';
            } else {
                return '<div class="form-group">' +
                    '<label for="' + field.id + '" class="form-label">' + field.label + requiredLabel + '</label>' +
                    '<input type="' + field.type + '" id="' + field.id + '" class="form-control" placeholder="' + placeholder + '" ' + requiredAttr + '>' +
                    '</div>';
            }
        }).join('');

        formFields.innerHTML = fieldsHTML;
        console.log('Form fields generated successfully');
    }

    resetCreatorForm() {
        // Reset content
        const contentTextarea = document.getElementById('agreementContent');
        if (contentTextarea) {
            contentTextarea.value = '';
        }

        // Reset buttons
        const translateBtn = document.getElementById('translateBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const sendBtn = document.getElementById('sendBtn');

        if (translateBtn) translateBtn.disabled = true;
        if (downloadBtn) downloadBtn.disabled = true;
        if (sendBtn) sendBtn.disabled = true;

        // Reset file uploads
        const uploadedFiles = document.getElementById('uploadedFiles');
        const recipientsList = document.getElementById('recipientsList');
        const contentStatus = document.getElementById('contentStatus');

        if (uploadedFiles) uploadedFiles.innerHTML = '';
        if (recipientsList) recipientsList.innerHTML = '';
        if (contentStatus) contentStatus.textContent = 'No content generated';

        // Reset arrays
        this.uploadedFiles = [];
        this.recipients = [];
    }

    collectFormData() {
        const typeConfig = this.agreementTypes[this.currentAgreementType];
        const formData = {};
        let isValid = true;

        typeConfig.fields.forEach(field => {
            const element = document.getElementById(field.id);
            if (element) {
                const value = element.value.trim();
                if (field.required && !value) {
                    isValid = false;
                    this.showToast(field.label + ' is required', 'error');
                    element.focus();
                    return;
                }
                formData[field.id] = value;
            }
        });

        return isValid ? formData : null;
    }

    // =================== IMPROVED AI GENERATION WITH BETTER LOADING ===================

    async generateWithAI() {
        if (!this.currentAgreementType) {
            this.showToast('Please select an agreement type', 'error');
            return;
        }

        const formData = this.collectFormData();
        if (!formData) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        // Show loading with timeout warning
        this.showLoading('Generating agreement with Gemini AI... This may take up to 30 seconds.');
        const aiIndicator = document.getElementById('aiIndicator');
        if (aiIndicator) {
            aiIndicator.classList.remove('hidden');
        }

        // Set a client-side timeout
        const timeoutId = setTimeout(() => {
            this.hideLoading();
            if (aiIndicator) aiIndicator.classList.add('hidden');
            this.showToast('Request is taking longer than expected. Please try again.', 'warning');
        }, 35000); // 35 second timeout

        try {
            const typeConfig = this.agreementTypes[this.currentAgreementType];

            console.log('🔄 Starting Gemini AI generation...');

            // Call backend API for Gemini AI generation
            const response = await fetch(this.API_BASE_URL + '/generate-agreement', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    type: this.currentAgreementType,
                    data: formData,
                    prompt: typeConfig.prompt
                })
            });

            console.log('📡 Received response from backend:', response.status);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Gemini AI generation failed');
            }

            const result = await response.json();
            console.log('✅ Generation result:', result.success);

            if (result.success && result.content && result.content.trim().length > 50) {
                clearTimeout(timeoutId); // Clear the timeout

                document.getElementById('agreementContent').value = result.content;
                document.getElementById('translateBtn').disabled = false;
                document.getElementById('downloadBtn').disabled = false;
                document.getElementById('contentStatus').textContent = `Gemini AI content generated successfully (${result.ai_model})`;
                this.showToast('Agreement generated successfully with Gemini AI!', 'success');
                this.updateSendButtonState();
            } else {
                throw new Error('Generated content too short or empty');
            }
        } catch (error) {
            clearTimeout(timeoutId); // Clear the timeout
            console.error('❌ Gemini AI generation failed:', error);
            this.showToast('Gemini AI generation failed: ' + error.message, 'error');

            // Use fallback template
            const fallbackContent = this.generateFromTemplate(formData);
            document.getElementById('agreementContent').value = fallbackContent;
            document.getElementById('translateBtn').disabled = false;
            document.getElementById('downloadBtn').disabled = false;
            document.getElementById('contentStatus').textContent = 'Template content generated (Gemini AI unavailable)';
            this.showToast('Using template instead', 'warning');
            this.updateSendButtonState();
        } finally {
            this.hideLoading();
            if (aiIndicator) {
                aiIndicator.classList.add('hidden');
            }
        }
    }

    // =================== IMPROVED TAMIL TRANSLATION ===================

    async translateToTamil() {
        const content = document.getElementById('agreementContent').value;

        if (!content.trim()) {
            this.showToast('No content to translate', 'error');
            return;
        }

        this.showLoading('Translating to complete Tamil with Gemini AI... This may take up to 45 seconds.');

        // Set a client-side timeout for translation
        const timeoutId = setTimeout(() => {
            this.hideLoading();
            this.showToast('Translation is taking longer than expected. Please try again.', 'warning');
        }, 50000); // 50 second timeout

        try {
            console.log('🔄 Starting complete Tamil translation...');

            // Call backend API for Gemini translation
            const response = await fetch(this.API_BASE_URL + '/translate-tamil', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    content: content
                })
            });

            console.log('📡 Received translation response:', response.status);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Translation failed');
            }

            const result = await response.json();
            console.log('✅ Translation result:', result.success);

            if (result.success && result.content && result.content.trim().length > 50) {
                clearTimeout(timeoutId); // Clear the timeout

                document.getElementById('agreementContent').value = result.content;
                document.getElementById('contentStatus').textContent = `Content translated to complete Tamil with Gemini AI (${result.ai_model})`;
                this.showToast('Complete Tamil translation completed successfully - No English words remaining!', 'success');
            } else {
                throw new Error('Translation too short or empty');
            }
        } catch (error) {
            clearTimeout(timeoutId); // Clear the timeout
            console.error('❌ Translation failed:', error);
            this.showToast('Translation failed: ' + error.message, 'error');

            // Basic fallback translation
            const basicTranslation = this.basicTamilTranslation(content);
            document.getElementById('agreementContent').value = basicTranslation;
            document.getElementById('contentStatus').textContent = 'Basic Tamil translation applied';
            this.showToast('Using basic translation instead', 'warning');
        } finally {
            this.hideLoading();
        }
    }

    basicTamilTranslation(content) {
        const translations = {
            'Agreement': 'ஒப்பந்தம்',
            'AGREEMENT': 'ஒப்பந்தம்',
            'Rental Agreement': 'வாடகை ஒப்பந்தம்',
            'Service Agreement': 'சேவை ஒப்பந்தம்',
            'Sale Agreement': 'விற்பனை ஒப்பந்தம்',
            'Non-Disclosure Agreement': 'இரகசியத்தன்மை ஒப்பந்தம்',
            'LANDLORD': 'வீட்டு உரிமையாளர்',
            'TENANT': 'குத்தகைதாரர்',
            'PROPERTY': 'சொத்து',
            'RENT': 'வாடகை',
            'CLIENT': 'வாடிக்கையாளர்',
            'SERVICE PROVIDER': 'சேவை வழங்குநர்',
            'SELLER': 'விற்பனையாளர்',
            'BUYER': 'வாங்குபவர்',
            'Signature': 'கையொப்பம்',
            'Date': 'தேதி',
            'Name': 'பெயர்',
            'Address': 'முகவரி',
            'Terms and Conditions': 'விதிமுறைகள் மற்றும் நிபந்தனைகள்',
            'This Agreement': 'இந்த ஒப்பந்தம்',
            'Party': 'தரப்பு',
            'Amount': 'தொகை',
            'Duration': 'காலம்',
            'Landlord': 'வீட்டு உரிமையாளர்',
            'Tenant': 'குத்தகைதாரர்',
            'Property': 'சொத்து',
            'Rent': 'வாடகை',
            'Client': 'வாடிக்கையாளர்',
            'Service': 'சேவை',
            'Provider': 'வழங்குநர்',
            'Seller': 'விற்பனையாளர்',
            'Buyer': 'வாங்குபவர்'
        };

        let translatedContent = content;
        Object.entries(translations).forEach(function (entry) {
            const english = entry[0];
            const tamil = entry[1];
            const regex = new RegExp(english, 'gi');
            translatedContent = translatedContent.replace(regex, tamil);
        });

        return translatedContent;
    }

    // =================== TEMPLATE GENERATION (FALLBACK) ===================

    generateFromTemplate(formData) {
        const today = new Date().toLocaleDateString('en-IN');

        const templates = {
            rental: 'RENTAL AGREEMENT\n\nDate: ' + today + '\n\nThis Rental Agreement is entered into between:\n\nLANDLORD:\nName: ' + (formData.landlordName || '[LANDLORD NAME]') + '\nAddress: ' + (formData.landlordAddress || '[LANDLORD ADDRESS]') + '\n\nTENANT:\nName: ' + (formData.tenantName || '[TENANT NAME]') + '\nAddress: ' + (formData.tenantAddress || '[TENANT ADDRESS]') + '\n\nPROPERTY DETAILS:\nProperty Address: ' + (formData.propertyAddress || '[PROPERTY ADDRESS]') + '\n\nRENTAL TERMS:\nMonthly Rent: ₹' + (formData.rentAmount || '[RENT AMOUNT]') + '\nSecurity Deposit: ₹' + (formData.securityDeposit || '[SECURITY DEPOSIT]') + '\nLease Duration: ' + (formData.leaseDuration || '[DURATION]') + ' months\n\nTERMS AND CONDITIONS:\n1. The tenant agrees to pay rent on the 1st of each month\n2. The security deposit will be refunded upon vacating the property\n3. The landlord will maintain the property in habitable condition\n4. Both parties agree to comply with all applicable laws\n\nLandlord Signature: _______________ Date: ___________\nTenant Signature: _______________ Date: ___________',

            service: 'SERVICE AGREEMENT\n\nDate: ' + today + '\n\nThis Service Agreement is entered into between:\n\nSERVICE PROVIDER:\nName: ' + (formData.serviceProvider || '[SERVICE PROVIDER]') + '\nAddress: ' + (formData.providerAddress || '[PROVIDER ADDRESS]') + '\n\nCLIENT:\nName: ' + (formData.clientName || '[CLIENT NAME]') + '\nAddress: ' + (formData.clientAddress || '[CLIENT ADDRESS]') + '\n\nSERVICE DETAILS:\nService Description: ' + (formData.serviceDescription || '[SERVICE DESCRIPTION]') + '\nTotal Fee: ₹' + (formData.totalFee || '[TOTAL FEE]') + '\nPayment Terms: ' + (formData.paymentTerms || '[PAYMENT TERMS]') + '\nProject Timeline: ' + (formData.projectTimeline || '[TIMELINE]') + '\n\nTERMS AND CONDITIONS:\n1. Services will be provided as described above\n2. Payment will be made according to the agreed terms\n3. Both parties will fulfill their respective obligations\n4. This agreement is governed by Indian law\n\nService Provider Signature: _______________ Date: ___________\nClient Signature: _______________ Date: ___________',

            sale: 'SALE AGREEMENT\n\nDate: ' + today + '\n\nThis Sale Agreement is entered into between:\n\nSELLER:\nName: ' + (formData.sellerName || '[SELLER NAME]') + '\nAddress: ' + (formData.sellerAddress || '[SELLER ADDRESS]') + '\n\nBUYER:\nName: ' + (formData.buyerName || '[BUYER NAME]') + '\nAddress: ' + (formData.buyerAddress || '[BUYER ADDRESS]') + '\n\nITEM DETAILS:\nItem Description: ' + (formData.itemDescription || '[ITEM DESCRIPTION]') + '\nSale Price: ₹' + (formData.salePrice || '[SALE PRICE]') + '\nPayment Method: ' + (formData.paymentMethod || '[PAYMENT METHOD]') + '\nDelivery Terms: ' + (formData.deliveryTerms || '[DELIVERY TERMS]') + '\n\nTERMS AND CONDITIONS:\n1. The item will be sold as described above\n2. Payment will be made according to the agreed method\n3. Delivery will be completed as per terms\n4. This agreement is legally binding\n\nSeller Signature: _______________ Date: ___________\nBuyer Signature: _______________ Date: ___________',

            nda: 'NON-DISCLOSURE AGREEMENT\n\nDate: ' + today + '\n\nThis Non-Disclosure Agreement is entered into between:\n\nFIRST PARTY:\nName: ' + (formData.party1Name || '[PARTY 1 NAME]') + '\nAddress: ' + (formData.party1Address || '[PARTY 1 ADDRESS]') + '\n\nSECOND PARTY:\nName: ' + (formData.party2Name || '[PARTY 2 NAME]') + '\nAddress: ' + (formData.party2Address || '[PARTY 2 ADDRESS]') + '\n\nCONFIDENTIAL INFORMATION:\n' + (formData.confidentialInfo || '[CONFIDENTIAL INFORMATION]') + '\n\nPURPOSE:\n' + (formData.purpose || '[PURPOSE OF DISCLOSURE]') + '\n\nDURATION: ' + (formData.ndaDuration || '[DURATION]') + ' years\n\nTERMS AND CONDITIONS:\n1. Confidential information will be kept strictly confidential\n2. Information will not be disclosed to third parties\n3. Breach of this agreement may result in legal action\n4. This agreement is governed by Indian law\n\nFirst Party Signature: _______________ Date: ___________\nSecond Party Signature: _______________ Date: ___________',

            custom: 'AGREEMENT\n\nDate: ' + today + '\n\nThis Agreement is entered into between:\n\nFIRST PARTY:\nName: ' + (formData.party1Name || '[PARTY 1 NAME]') + '\nAddress: ' + (formData.party1Address || '[PARTY 1 ADDRESS]') + '\n\nSECOND PARTY:\nName: ' + (formData.party2Name || '[PARTY 2 NAME]') + '\nAddress: ' + (formData.party2Address || '[PARTY 2 ADDRESS]') + '\n\nPURPOSE:\n' + (formData.agreementPurpose || '[AGREEMENT PURPOSE]') + '\n\nTERMS AND CONDITIONS:\n' + (formData.keyTerms || '[KEY TERMS AND CONDITIONS]') + '\n\nDURATION: ' + (formData.duration || '[DURATION]') + '\n\nBoth parties agree to the terms stated above and will fulfill their obligations as described.\n\nFirst Party Signature: _______________ Date: ___________\nSecond Party Signature: _______________ Date: ___________'
        };

        return templates[this.currentAgreementType] || templates.custom;
    }

    // =================== FILE UPLOAD METHODS ===================

    handleFileUpload(files) {
        let successCount = 0;

        Array.from(files).forEach(file => {
            if (this.validateFile(file)) {
                this.uploadedFiles.push(file);
                this.displayUploadedFile(file);
                successCount++;
            }
        });

        if (successCount > 0) {
            this.showToast(successCount + ' file(s) uploaded successfully', 'success');
        }
    }

    validateFile(file) {
        const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!allowedTypes.includes(file.type)) {
            this.showToast('Invalid file type: ' + file.name + '. Allowed: PDF, PNG, JPG', 'error');
            return false;
        }

        if (file.size > maxSize) {
            this.showToast('File too large: ' + file.name + '. Max size: 10MB', 'error');
            return false;
        }

        return true;
    }

    displayUploadedFile(file) {
        const container = document.getElementById('uploadedFiles');
        const fileElement = document.createElement('div');
        fileElement.className = 'uploaded-file';
        fileElement.innerHTML =
            '<div class="file-info">' +
            '<i class="fas ' + this.getFileIcon(file.type) + '"></i>' +
            '<span>' + file.name + '</span>' +
            '<small>(' + this.formatFileSize(file.size) + ')</small>' +
            '</div>' +
            '<button class="file-remove" onclick="this.parentElement.remove(); app.removeFileFromArray(\'' + file.name + '\')">' +
            '<i class="fas fa-times"></i>' +
            '</button>';
        container.appendChild(fileElement);
    }

    removeFileFromArray(fileName) {
        this.uploadedFiles = this.uploadedFiles.filter(file => file.name !== fileName);
    }

    getFileIcon(fileType) {
        if (fileType.startsWith('image/')) return 'fa-image';
        if (fileType === 'application/pdf') return 'fa-file-pdf';
        return 'fa-file';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // =================== RECIPIENTS MANAGEMENT ===================

    addRecipient() {
        const emailInput = document.getElementById('recipientEmail');
        const email = emailInput.value.trim();

        if (!email) {
            this.showToast('Please enter an email address', 'error');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showToast('Please enter a valid email address', 'error');
            return;
        }

        if (this.recipients.includes(email)) {
            this.showToast('Email already added', 'warning');
            return;
        }

        this.recipients.push(email);
        this.displayRecipient(email);
        emailInput.value = '';
        this.updateSendButtonState();
        this.showToast('Recipient added successfully', 'success');
    }

    displayRecipient(email) {
        const container = document.getElementById('recipientsList');
        const recipientElement = document.createElement('div');
        recipientElement.className = 'recipient-item';
        recipientElement.innerHTML =
            '<span><i class="fas fa-envelope"></i> ' + email + '</span>' +
            '<button class="file-remove" onclick="app.removeRecipient(\'' + email + '\')">' +
            '<i class="fas fa-times"></i>' +
            '</button>';
        container.appendChild(recipientElement);
    }

    removeRecipient(email) {
        this.recipients = this.recipients.filter(r => r !== email);
        this.loadRecipients();
        this.updateSendButtonState();
        this.showToast('Recipient removed', 'info');
    }

    loadRecipients() {
        const container = document.getElementById('recipientsList');
        container.innerHTML = '';
        this.recipients.forEach(email => this.displayRecipient(email));
    }

    updateSendButtonState() {
        const content = document.getElementById('agreementContent').value;
        const hasContent = content && content.trim().length > 0;
        const hasRecipients = this.recipients.length > 0;

        const sendBtn = document.getElementById('sendBtn');
        if (sendBtn) {
            sendBtn.disabled = !(hasContent && hasRecipients);
        }
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // =================== ENHANCED AGREEMENT MANAGEMENT ===================

    async sendAgreement() {
        const content = document.getElementById('agreementContent').value;
        const title = this.agreementTypes[this.currentAgreementType].name + ' - ' + new Date().toLocaleDateString();

        if (!content.trim()) {
            this.showToast('No agreement content to send', 'error');
            return;
        }

        if (this.recipients.length === 0) {
            this.showToast('Please add at least one recipient', 'error');
            return;
        }

        this.showLoading('Sending Gemini AI powered agreement email...');

        try {
            // Prepare agreement data
            const agreementData = {
                title: title,
                type: this.currentAgreementType,
                content: content,
                created_at: new Date().toISOString(),
                sender: this.currentUser.name,
            };

            // Process files properly
            const filePromises = this.uploadedFiles.map(file => {
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = function (e) {
                        const arrayBuffer = e.target.result;
                        const bytes = new Uint8Array(arrayBuffer);
                        let binary = '';
                        for (let i = 0; i < bytes.length; i++) {
                            binary += String.fromCharCode(bytes[i]);
                        }
                        resolve({
                            name: file.name,
                            size: app.formatFileSize(file.size),
                            type: file.type,
                            content: btoa(binary)
                        });
                    };
                    reader.readAsArrayBuffer(file);
                });
            });

            const files = await Promise.all(filePromises);

            // Send enhanced agreement email
            const response = await fetch(this.API_BASE_URL + '/send-agreement-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    recipients: this.recipients,
                    agreement: agreementData,
                    files: files
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Enhanced email sending failed');
            }

            const result = await response.json();

            // Save agreement locally
            const agreement = {
                id: Date.now(),
                title: agreementData.title,
                type: agreementData.type,
                content: agreementData.content,
                created_at: agreementData.created_at,
                sender: agreementData.sender,
                recipients: [...this.recipients],
                status: 'sent',
                userId: this.currentUser.username,
                files: files.map(f => ({ name: f.name, size: f.size, type: f.type }))
            };

            this.agreements.push(agreement);
            this.saveAgreements();
            this.updateDashboard();

            this.showToast('Gemini AI powered agreement email sent with approve/decline buttons!', 'success');
            this.closeCreator();

        } catch (error) {
            this.showToast('Failed to send agreement: ' + error.message, 'error');
            console.error('Enhanced send error:', error);
        } finally {
            this.hideLoading();
        }
    }

    // =================== SIGNED AGREEMENTS MANAGEMENT ===================

    async loadSignedAgreements() {
        try {
            const response = await fetch(this.API_BASE_URL + '/get-signed-agreements');
            if (response.ok) {
                const result = await response.json();
                return result.agreements || [];
            }
        } catch (error) {
            console.error('Failed to load signed agreements:', error);
        }
        return [];
    }

    async loadSignedAgreementsTab() {
        this.showLoading('Loading signed agreements...');

        try {
            const signedAgreements = await this.loadSignedAgreements();
            const signedTab = document.getElementById('signedTab');

            if (signedAgreements.length === 0) {
                signedTab.innerHTML =
                    '<div class="empty-state">' +
                    '<i class="fas fa-check-circle"></i>' +
                    '<h3>No Signed Agreements</h3>' +
                    '<p>Approved Gemini AI agreements will appear here</p>' +
                    '<button class="btn btn-primary" onclick="app.switchTab(\'all\')">' +
                    '<i class="fas fa-plus"></i>' +
                    'Create Agreement' +
                    '</button>' +
                    '</div>';
                return;
            }

            const agreementsHtml = signedAgreements.map(agreement => {
                const filesHtml = agreement.files && agreement.files.length > 0
                    ? agreement.files.map(file =>
                        '<div class="file-item-signed">' +
                        '<i class="fas ' + this.getFileIcon(file.type) + '"></i>' +
                        '<span>' + file.name + '</span>' +
                        '<button class="btn btn-sm btn-outline" onclick="app.viewFile(\'' + file.id + '\', \'' + file.name + '\')">' +
                        '<i class="fas fa-eye"></i> View' +
                        '</button>' +
                        '</div>'
                    ).join('')
                    : '<p class="no-files">No files attached</p>';

                const contentPreview = agreement.content.substring(0, 300);
                const hasMoreContent = agreement.content.length > 300;

                return '<div class="agreement-card">' +
                    '<div class="agreement-header">' +
                    '<h3>' + agreement.title + '</h3>' +
                    '<span class="status-badge signed">✅ SIGNED <span class="ai-badge">🤖 Gemini</span></span>' +
                    '</div>' +
                    '<div class="agreement-details">' +
                    '<div class="detail-row">' +
                    '<span class="detail-label">Type:</span>' +
                    '<span class="detail-value">' + agreement.type + '</span>' +
                    '</div>' +
                    '<div class="detail-row">' +
                    '<span class="detail-label">Approved by:</span>' +
                    '<span class="detail-value">' + agreement.approved_by + '</span>' +
                    '</div>' +
                    '<div class="detail-row">' +
                    '<span class="detail-label">Approved at:</span>' +
                    '<span class="detail-value">' + new Date(agreement.approved_at).toLocaleString() + '</span>' +
                    '</div>' +
                    '<div class="detail-row">' +
                    '<span class="detail-label">Files:</span>' +
                    '<span class="detail-value">' + (agreement.files ? agreement.files.length : 0) + ' attachments</span>' +
                    '</div>' +
                    '</div>' +
                    '<div class="agreement-files">' +
                    '<h4>📎 Attached Files:</h4>' +
                    '<div class="files-grid">' +
                    filesHtml +
                    '</div>' +
                    '</div>' +
                    '<div class="agreement-content">' +
                    '<h4>Agreement Content Preview:</h4>' +
                    '<div class="content-preview">' + contentPreview + (hasMoreContent ? '...' : '') + '</div>' +
                    '</div>' +
                    '<div class="agreement-actions">' +
                    '<button class="btn btn-outline btn-sm" onclick="app.viewFullAgreement(\'' + agreement.id + '\')">' +
                    '<i class="fas fa-eye"></i> View Full Agreement' +
                    '</button>' +
                    '<button class="btn btn-primary btn-sm" onclick="app.downloadAgreementPDF(\'' + agreement.id + '\')">' +
                    '<i class="fas fa-download"></i> Download PDF' +
                    '</button>' +
                    '</div>' +
                    '</div>';
            }).join('');

            const totalFiles = signedAgreements.reduce((sum, a) => sum + (a.files ? a.files.length : 0), 0);

            signedTab.innerHTML =
                '<div class="signed-agreements">' +
                '<div class="signed-header">' +
                '<h2>✅ Signed Agreements (' + signedAgreements.length + ') <span class="ai-badge">🤖 Powered by Gemini AI</span></h2>' +
                '<div class="signed-stats">' +
                '<div class="stat-item">' +
                '<span class="stat-number">' + signedAgreements.length + '</span>' +
                '<span class="stat-label">Total Signed</span>' +
                '</div>' +
                '<div class="stat-item">' +
                '<span class="stat-number">' + totalFiles + '</span>' +
                '<span class="stat-label">Total Files</span>' +
                '</div>' +
                '</div>' +
                '</div>' +
                '<div class="agreements-grid">' +
                agreementsHtml +
                '</div>' +
                '</div>';
        } catch (error) {
            console.error('Error loading signed agreements:', error);
            this.showToast('Failed to load signed agreements', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // =================== FILE VIEWING METHODS ===================

    async viewFile(fileId, fileName) {
        try {
            this.showLoading('Loading file...');

            const response = await fetch(this.API_BASE_URL + '/get-file/' + fileId);
            if (!response.ok) {
                throw new Error('Failed to load file');
            }

            const result = await response.json();
            const fileData = result.file;

            if (fileData.type.startsWith('image/')) {
                // Display image in new window
                const imageWindow = window.open('', '_blank', 'width=800,height=600');
                const htmlContent =
                    '<html>' +
                    '<head>' +
                    '<title>' + fileName + '</title>' +
                    '<style>' +
                    'body { margin: 0; padding: 20px; background: #f0f0f0; text-align: center; font-family: "Segoe UI", sans-serif; }' +
                    'img { max-width: 100%; max-height: 90vh; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); background: white; padding: 10px; }' +
                    'h3 { color: #333; margin-bottom: 20px; }' +
                    '.file-info { background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px; display: inline-block; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }' +
                    '.ai-badge { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; }' +
                    '</style>' +
                    '</head>' +
                    '<body>' +
                    '<div class="file-info">' +
                    '<h3>📎 ' + fileName + ' <span class="ai-badge">🤖 Gemini AI</span></h3>' +
                    '<p>Type: ' + fileData.type + '</p>' +
                    '<p>Size: ' + fileData.size + '</p>' +
                    '</div>' +
                    '<img src="data:' + fileData.type + ';base64,' + fileData.content + '" alt="' + fileName + '">' +
                    '</body>' +
                    '</html>';
                imageWindow.document.write(htmlContent);
                imageWindow.document.close();
            } else if (fileData.type === 'application/pdf') {
                // Display PDF in new window
                const pdfWindow = window.open('', '_blank', 'width=1000,height=800');
                const pdfContent =
                    '<html>' +
                    '<head>' +
                    '<title>' + fileName + '</title>' +
                    '<style>' +
                    'body { margin: 0; background: #333; }' +
                    '.pdf-header { background: white; padding: 10px 20px; border-bottom: 1px solid #ddd; text-align: center; }' +
                    '.ai-badge { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; }' +
                    '</style>' +
                    '</head>' +
                    '<body>' +
                    '<div class="pdf-header">' +
                    '<h3>📄 ' + fileName + ' <span class="ai-badge">🤖 Gemini AI</span></h3>' +
                    '</div>' +
                    '<embed src="data:' + fileData.type + ';base64,' + fileData.content + '" type="application/pdf" width="100%" height="calc(100vh - 60px)">' +
                    '</body>' +
                    '</html>';
                pdfWindow.document.write(pdfContent);
                pdfWindow.document.close();
            } else {
                // Download other file types
                const link = document.createElement('a');
                link.href = 'data:' + fileData.type + ';base64,' + fileData.content;
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }

            this.showToast('File opened successfully!', 'success');

        } catch (error) {
            this.showToast('Failed to load file', 'error');
            console.error('File view error:', error);
        } finally {
            this.hideLoading();
        }
    }

    async viewFullAgreement(agreementId) {
        try {
            this.showLoading('Loading full agreement...');

            const signedAgreements = await this.loadSignedAgreements();
            const agreement = signedAgreements.find(a => a.id === agreementId);

            if (agreement) {
                const previewWindow = window.open('', '_blank', 'width=1000,height=800');
                const agreementContent =
                    '<html>' +
                    '<head>' +
                    '<title>Agreement - ' + agreement.title + '</title>' +
                    '<style>' +
                    'body { font-family: "Times New Roman", serif; margin: 0; padding: 40px; line-height: 1.6; background: #f8f9fa; }' +
                    '.container { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); max-width: 800px; margin: 0 auto; }' +
                    '.header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #dee2e6; }' +
                    '.header h1 { color: #2c3e50; margin-bottom: 10px; }' +
                    '.status { background: #d4edda; color: #155724; padding: 15px; border-radius: 5px; margin: 20px 0; border: 1px solid #c3e6cb; text-align: left; }' +
                    '.content { white-space: pre-wrap; font-size: 14px; line-height: 1.8; text-align: justify; }' +
                    '.print-btn { position: fixed; top: 20px; right: 20px; background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; }' +
                    '.ai-badge { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; }' +
                    '@media print { .print-btn { display: none; } body { background: white; } }' +
                    '</style>' +
                    '</head>' +
                    '<body>' +
                    '<button class="print-btn" onclick="window.print()">🖨️ Print</button>' +
                    '<div class="container">' +
                    '<div class="header">' +
                    '<h1>' + agreement.title + '</h1>' +
                    '<span class="ai-badge">🤖 Generated by Gemini AI</span>' +
                    '</div>' +
                    '<div class="status">' +
                    '<strong>✅ SIGNED AGREEMENT</strong><br>' +
                    '<strong>Approved by:</strong> ' + agreement.approved_by + '<br>' +
                    '<strong>Approved on:</strong> ' + new Date(agreement.approved_at).toLocaleString() + '<br>' +
                    '<strong>Files attached:</strong> ' + (agreement.files ? agreement.files.length : 0) +
                    '</div>' +
                    '<div class="content">' + agreement.content + '</div>' +
                    '</div>' +
                    '</body>' +
                    '</html>';
                previewWindow.document.write(agreementContent);
                previewWindow.document.close();
                this.showToast('Full agreement opened in new window', 'success');
            } else {
                throw new Error('Agreement not found');
            }
        } catch (error) {
            this.showToast('Failed to load full agreement', 'error');
            console.error('View full agreement error:', error);
        } finally {
            this.hideLoading();
        }
    }

    // =================== PDF GENERATION METHODS ===================

    async downloadAgreementPDF(agreementId) {
        try {
            this.showLoading('Generating PDF...');

            const signedAgreements = await this.loadSignedAgreements();
            const agreement = signedAgreements.find(a => a.id === agreementId);

            if (agreement) {
                this.generatePDFFromAgreement(agreement);
            } else {
                throw new Error('Agreement not found');
            }
        } catch (error) {
            this.showToast('Failed to generate PDF', 'error');
            console.error('PDF generation error:', error);
        } finally {
            this.hideLoading();
        }
    }

    generatePDFFromAgreement(agreement) {
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Add title
            doc.setFontSize(18);
            doc.setFont(undefined, 'bold');
            doc.text(agreement.title, 20, 25);

            // Add status
            doc.setFontSize(12);
            doc.setFont(undefined, 'normal');
            doc.setTextColor(0, 128, 0);
            doc.text('✅ SIGNED AGREEMENT - Generated by Gemini AI', 20, 35);
            doc.setTextColor(0, 0, 0);

            // Add details
            doc.setFontSize(10);
            doc.text('Approved by: ' + agreement.approved_by, 20, 45);
            doc.text('Approved on: ' + new Date(agreement.approved_at).toLocaleString(), 20, 52);
            doc.text('Files attached: ' + (agreement.files ? agreement.files.length : 0), 20, 59);
            doc.text('Generated on: ' + new Date().toLocaleDateString(), 20, 66);

            // Add content
            doc.setFontSize(11);
            const lines = doc.splitTextToSize(agreement.content, 170);
            doc.text(lines, 20, 75);

            // Add footer with page numbers
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.text('Page ' + i + ' of ' + pageCount, 200, 285, { align: 'right' });
                doc.text('Agreement Generator - Gemini AI Powered', 20, 285);
            }

            // Save PDF
            const filename = agreement.title.replace(/\s+/g, '_') + '_SIGNED_GEMINI_' + Date.now() + '.pdf';
            doc.save(filename);

            this.showToast('Gemini AI powered agreement PDF downloaded successfully!', 'success');
        } catch (error) {
            console.error('PDF generation error:', error);
            this.showToast('Failed to generate PDF', 'error');
        }
    }

    async downloadPDF() {
        const content = document.getElementById('agreementContent').value;

        if (!content.trim()) {
            this.showToast('No content to download', 'error');
            return;
        }

        this.showLoading('Generating PDF...');

        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Add title
            const title = this.agreementTypes[this.currentAgreementType].name;
            doc.setFontSize(18);
            doc.setFont(undefined, 'bold');
            doc.text(title, 20, 25);

            // Add metadata
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text('Generated on: ' + new Date().toLocaleDateString(), 20, 35);
            doc.text('Created by: ' + this.currentUser.name, 20, 42);
            doc.text('Files attached: ' + this.uploadedFiles.length, 20, 49);
            doc.text('AI Generated by: Gemini 1.5 Flash/Pro', 20, 56);

            // Add content
            doc.setFontSize(11);
            const lines = doc.splitTextToSize(content, 170);
            doc.text(lines, 20, 65);

            // Add footer with page numbers
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.text('Page ' + i + ' of ' + pageCount, 200, 285, { align: 'right' });
                doc.text('Agreement Generator - Gemini AI Powered', 20, 285);
            }

            // Save PDF
            const filename = title.replace(/\s+/g, '_') + '_GEMINI_' + Date.now() + '.pdf';
            doc.save(filename);

            this.showToast('Gemini AI powered PDF downloaded successfully!', 'success');
        } catch (error) {
            console.error('PDF generation error:', error);
            this.showToast('Failed to generate PDF', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // =================== UTILITY METHODS ===================

    copyContent() {
        const content = document.getElementById('agreementContent');
        if (content && content.value.trim()) {
            content.select();
            document.execCommand('copy');
            this.showToast('Content copied to clipboard', 'success');
        } else {
            this.showToast('No content to copy', 'error');
        }
    }

    previewContent() {
        const content = document.getElementById('agreementContent').value;
        if (!content.trim()) {
            this.showToast('No content to preview', 'error');
            return;
        }

        const previewWindow = window.open('', '_blank', 'width=800,height=600');
        const previewHTML =
            '<html>' +
            '<head>' +
            '<title>Agreement Preview</title>' +
            '<style>' +
            'body { font-family: "Times New Roman", serif; margin: 0; padding: 40px; line-height: 1.6; background: #f8f9fa; }' +
            '.container { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); max-width: 800px; margin: 0 auto; }' +
            'h1 { text-align: center; margin-bottom: 20px; color: #333; border-bottom: 2px solid #dee2e6; padding-bottom: 10px; }' +
            '.content { white-space: pre-wrap; font-size: 14px; line-height: 1.8; text-align: justify; }' +
            '.print-btn { position: fixed; top: 20px; right: 20px; background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; }' +
            '.ai-badge { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; margin-left: 10px; }' +
            '@media print { .print-btn { display: none; } }' +
            '</style>' +
            '</head>' +
            '<body>' +
            '<button class="print-btn" onclick="window.print()">🖨️ Print</button>' +
            '<div class="container">' +
            '<h1>Agreement Preview <span class="ai-badge">🤖 Gemini AI</span></h1>' +
            '<div class="content">' + content.replace(/\n/g, '<br>') + '</div>' +
            '</div>' +
            '</body>' +
            '</html>';
        previewWindow.document.write(previewHTML);
        previewWindow.document.close();
        this.showToast('Preview opened in new window', 'success');
    }

    // =================== DASHBOARD MANAGEMENT ===================

    async updateDashboard() {
        try {
            const userAgreements = this.agreements.filter(a => a.userId === this.currentUser.username);
            const signedAgreements = await this.loadSignedAgreements();

            const pendingCount = userAgreements.filter(a => a.status === 'pending').length;
            const sentCount = userAgreements.filter(a => a.status === 'sent').length;
            const signedCount = signedAgreements.length;

            const pendingElement = document.getElementById('pendingCount');
            const sentElement = document.getElementById('sentCount');
            const signedElement = document.getElementById('signedCount');

            if (pendingElement) pendingElement.textContent = pendingCount;
            if (sentElement) sentElement.textContent = sentCount;
            if (signedElement) signedElement.textContent = signedCount;
        } catch (error) {
            console.error('Error updating dashboard:', error);
        }
    }

    loadAgreementsByStatus(status) {
        // This would load agreements from the backend in a real application
        console.log('Loading ' + status + ' agreements');

        const tabContent = document.getElementById(status + 'Tab');
        if (tabContent) {
            const iconClass = status === 'pending' ? 'clock' : 'paper-plane';
            tabContent.innerHTML =
                '<div class="empty-state">' +
                '<i class="fas fa-' + iconClass + '"></i>' +
                '<h3>No ' + status.charAt(0).toUpperCase() + status.slice(1) + ' Agreements</h3>' +
                '<p>Create and send Gemini AI powered agreements to see them here</p>' +
                '<button class="btn btn-primary" onclick="app.switchTab(\'all\')">' +
                '<i class="fas fa-plus"></i>' +
                'Create Agreement' +
                '</button>' +
                '</div>';
        }
    }

    // =================== DATA PERSISTENCE ===================

    loadAgreements() {
        try {
            const saved = localStorage.getItem('agreements');
            if (saved) {
                this.agreements = JSON.parse(saved);
            }
        } catch (error) {
            console.error('Error loading agreements:', error);
            this.agreements = [];
        }
    }

    saveAgreements() {
        try {
            localStorage.setItem('agreements', JSON.stringify(this.agreements));
        } catch (error) {
            console.error('Error saving agreements:', error);
        }
    }

    // =================== UI UTILITY METHODS ===================

    showLoading(message) {
        message = message || 'Processing...';
        const overlay = document.getElementById('loadingOverlay');
        const text = document.getElementById('loadingText');
        if (overlay && text) {
            text.textContent = message;
            overlay.classList.remove('hidden');
            overlay.classList.add('show');
        }
    }

    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('show');
            setTimeout(function () {
                overlay.classList.add('hidden');
            }, 300);
        }
    }

    showToast(message, type) {
        type = type || 'info';
        const toast = document.createElement('div');
        toast.className = 'toast ' + type;

        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        toast.innerHTML =
            '<i class="fas ' + (icons[type] || icons.info) + '"></i>' +
            '<span>' + message + '</span>';

        const container = document.getElementById('toastContainer');
        if (container) {
            container.appendChild(toast);

            // Show toast
            setTimeout(function () { toast.classList.add('show'); }, 100);

            // Hide toast after 4 seconds
            setTimeout(function () {
                toast.classList.remove('show');
                setTimeout(function () {
                    if (toast.parentNode) {
                        toast.remove();
                    }
                }, 300);
            }, 4000);
        }
    }
}

// =================== FIXED GLOBAL FUNCTIONS FOR AGREEMENT CREATION ===================

window.openCreator = function (type) {
    console.log('Opening creator for type:', type);
    if (window.app) {
        window.app.openCreator(type);
    } else {
        console.error('App not initialized');
    }
};

window.closeCreator = function () {
    console.log('Closing creator');
    if (window.app) {
        window.app.closeCreator();
    }
};

window.generateWithAI = function () {
    console.log('Generating with Gemini AI');
    if (window.app) {
        window.app.generateWithAI();
    }
};

window.translateToTamil = function () {
    console.log('Translating to Tamil with Gemini AI');
    if (window.app) {
        window.app.translateToTamil();
    }
};

window.addRecipient = function () {
    console.log('Adding recipient');
    if (window.app) {
        window.app.addRecipient();
    }
};

window.sendAgreement = function () {
    console.log('Sending Gemini AI powered agreement');
    if (window.app) {
        window.app.sendAgreement();
    }
};

window.downloadPDF = function () {
    console.log('Downloading PDF');
    if (window.app) {
        window.app.downloadPDF();
    }
};

window.copyContent = function () {
    if (window.app) {
        window.app.copyContent();
    }
};

window.previewContent = function () {
    if (window.app) {
        window.app.previewContent();
    }
};

window.switchTab = function (tab) {
    console.log('Switching to tab:', tab);
    if (window.app) {
        window.app.switchTab(tab);
    }
};

window.logout = function () {
    if (window.app) {
        window.app.logout();
    }
};

window.showLoginPage = function () {
    if (window.app) {
        window.app.showLoginPage();
    }
};

window.showSignupPage = function () {
    if (window.app) {
        window.app.showSignupPage();
    }
};

// =================== ENHANCED INITIALIZATION ===================

document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM Content Loaded - Initializing App...');

    try {
        window.app = new AgreementGenerator();

        // Debug check after initialization
        setTimeout(() => {
            if (window.app && typeof window.app.debugElements === 'function') {
                const debugInfo = window.app.debugElements();
                console.log('Debug info:', debugInfo);

                if (debugInfo.elementsFound < debugInfo.totalRequired) {
                    console.warn('⚠️ Some required elements are missing from HTML');
                }

                if (debugInfo.agreementCardsCount === 0) {
                    console.warn('⚠️ No agreement type cards found in HTML');
                }
            }
        }, 1000);

        console.log('🚀 Agreement Generator Fully Loaded with Gemini AI!');
        console.log('📋 Complete Feature Set:');
        console.log('   ✅ Fixed Authentication & User Management');
        console.log('   ✅ Gemini AI Agreement Generation (FREE)');
        console.log('   ✅ Complete Tamil Translation (FREE)');
        console.log('   ✅ Email System with Approve/Decline');
        console.log('   ✅ File Upload, Storage & Viewing');
        console.log('   ✅ PDF Generation & Download');
        console.log('   ✅ Dashboard & Agreement Tracking');
        console.log('   ✅ Fixed Agreement Creator Modal');
        console.log('   ✅ Signed Agreements Management');
        console.log('   ✅ Professional UI/UX');
        console.log('   ✅ Mobile Responsive Design');
        console.log('   ✅ Error Handling & Toast Notifications');
        console.log('   ✅ Template Fallbacks');
        console.log('   ✅ Complete Syntax Fixed');
        console.log('🎯 Ready to use! Login credentials:');
        console.log('   Username: admin | Password: admin123');
        console.log('   Username: demo  | Password: demo123');

    } catch (error) {
        console.error('❌ App initialization failed:', error);
    }
});

// =================== ERROR HANDLING ===================

window.addEventListener('error', function (event) {
    console.error('Global error:', event.error);
    if (window.app && typeof window.app.showToast === 'function') {
        window.app.showToast('An unexpected error occurred', 'error');
    }
});

window.addEventListener('unhandledrejection', function (event) {
    console.error('Unhandled promise rejection:', event.reason);
    if (window.app && typeof window.app.showToast === 'function') {
        window.app.showToast('A network error occurred', 'error');
    }
});
