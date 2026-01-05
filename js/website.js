// 宠物奇点官网JavaScript
class PetAdventureWebsite {
    constructor() {
        // 使用全局API配置
        this.apiBaseURL = ApiConfig.getApiUrl();
        console.log('🌐 API地址:', this.apiBaseURL);
        
        // 监听配置变化
        ApiConfig.onConfigChange((newApiUrl, timestamp) => {
            const oldUrl = this.apiBaseURL;
            this.apiBaseURL = newApiUrl;
            console.log('🔄 Website API地址已更新:', oldUrl, '->', newApiUrl);
        });
        this.isAdmin = false;
        this.isLoggedIn = false;
        this.init();
    }

    async init() {
        this.bindEvents();
        this.initAnimations();
        this.startCounterAnimation();
        await this.fetchDashboardData();
        this.checkScrollEffect();
        
        // 将实例和函数暴露到全局作用域
        window.websiteInstance = this;
        window.goToAdminLogin = () => this.goToAdminLogin();
    }

    // 绑定事件
    bindEvents() {
        // 导航菜单切换
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.scrollToSection(targetId);
                
                // 更新活动状态
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });

        // 管理员登录表单
        const adminLoginForm = document.getElementById('adminLoginForm');
        if (adminLoginForm) {
            adminLoginForm.addEventListener('submit', (e) => this.handleAdminLogin(e));
        }



        // 管理员按钮现在使用直接链接，不需要JavaScript事件
        // 注释掉旧的事件监听器以允许默认链接跳转
        // const adminBtn = document.querySelector('.nav-btn');
        // if (adminBtn) {
        //     console.log('✅ 找到管理员按钮，添加点击事件');
        //     adminBtn.addEventListener('click', (e) => {
        //         console.log('🔗 管理员按钮被点击');
        //         e.preventDefault();
        //         this.goToAdminLogin();
        //     });
        // } else {
        //     console.log('❌ 未找到管理员按钮');
        // }

        // 滚动事件
        window.addEventListener('scroll', () => this.checkScrollEffect());

        // 平滑滚动
        this.initSmoothScroll();
    }

    // 平滑滚动
    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // 跳转到Vue版管理员登录页面
    goToAdminLogin() {
        console.log('🔗 点击管理员按钮，准备跳转到Vue版管理后台');

        // 使用正确的Vue管理后台URL（端口3001）
        const targetUrl = 'http://localhost:3001/login';

        // 多种方法尝试跳转
        try {
            // 方法1：直接window.open
            const newWindow = window.open(targetUrl, '_blank', 'noopener,noreferrer');
            if (newWindow) {
                console.log('✅ window.open成功:', targetUrl);
                newWindow.focus();
            } else {
                throw new Error('window.open被阻止');
            }
        } catch (error) {
            console.log('window.open失败，尝试方法2:', error.message);
            // 方法2：创建链接并模拟点击（最可靠，不会被拦截）
            const a = document.createElement('a');
            a.href = targetUrl;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';

            // 添加到DOM并触发点击
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }

        console.log('✅ 跳转命令已执行:', targetUrl);

        // 显示提示信息
        try {
            this.showNotification('正在跳转到管理后台...', 'info');
        } catch (e) {
            console.log('显示通知失败:', e);
        }

        // 延迟显示成功提示
        setTimeout(() => {
            try {
                this.showNotification('管理后台应该已在新标签页打开', 'success');
            } catch (e) {
                console.log('显示成功通知失败:', e);
            }
        }, 500);
    }

    // 检查Vue版服务是否可用
    async checkVueAdminService() {
        try {
            const response = await fetch('http://localhost:3000', {
                method: 'GET',
                mode: 'no-cors',
                signal: AbortSignal.timeout(3000)
            });
            return true;
        } catch (error) {
            console.log('Vue版服务检查结果:', error.message);
            return false;
        }
    }

    // 处理管理员登录
    async handleAdminLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('adminUsername').value;
        const password = document.getElementById('adminPassword').value;
        
        if (!username || !password) {
            this.showNotification('请输入用户名和密码', 'error');
            return;
        }

        // 显示加载状态
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登录中...';
        submitBtn.disabled = true;

        try {
            // 尝试API登录
            const response = await fetch(`${this.apiBaseURL}/api/admin/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok && data.success && data.data.token) {
                // 登录成功
                localStorage.setItem('adminToken', data.data.token);
                localStorage.setItem('adminUser', JSON.stringify(data.data.user));
                
                this.showNotification('登录成功，正在跳转到管理后台...', 'success');
                
                // 跳转到管理后台
                setTimeout(() => {
                    window.open('admin-direct.html', '_blank');
                }, 1500);
                
            } else {
                // API登录失败，尝试本地验证
                if (username === 'admin' && password === 'admin123') {
                    const fakeToken = 'local_admin_token_' + Date.now();
                    const fakeUser = {
                        id: 1,
                        name: '管理员',
                        username: 'admin',
                        role: 'super_admin'
                    };
                    
                    localStorage.setItem('adminToken', fakeToken);
                    localStorage.setItem('adminUser', JSON.stringify(fakeUser));
                    
                    this.showNotification('本地登录成功，正在跳转到管理后台...', 'success');
                    
                    setTimeout(() => {
                        window.open('admin-direct.html', '_blank');
                    }, 1500);
                } else {
                    throw new Error(data.message || '用户名或密码错误');
                }
            }

        } catch (error) {
            console.error('登录错误:', error);
            this.showNotification(`登录失败: ${error.message}`, 'error');
        } finally {
            // 恢复按钮状态
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            // 关闭登录弹窗
            setTimeout(() => {
                this.toggleAdminLogin();
            }, 2000);
        }
    }



    // 获取仪表板数据
    async fetchDashboardData() {
        try {
            console.log('📡 开始获取仪表板数据...');
            
            // 使用新的公共API获取数据
            const statsResponse = await fetch(`${this.apiBaseURL}/api/public/statistics`);
            
            if (statsResponse.ok) {
                const statsData = await statsResponse.json();
                if (statsData.success && statsData.data) {
                    console.log('✅ 成功获取公共统计数据');
                    
                    const dashboardData = {
                        totalUsers: statsData.data.totalUsers || 12580,
                        totalPosts: statsData.data.totalPosts || 8965,
                        totalInteractions: statsData.data.totalInteractions || 45678,
                        totalProducts: statsData.data.totalProducts || 1234
                    };
                    
                    this.updateDashboardData(dashboardData);
                    console.log('📊 仪表板数据更新完成:', dashboardData);
                    return;
                }
            }
            
            // 如果公共API失败，尝试获取详细的仪表板数据
            const dashboardResponse = await fetch(`${this.apiBaseURL}/api/public/dashboard`);
            
            if (dashboardResponse.ok) {
                const dashboardData = await dashboardResponse.json();
                if (dashboardData.success && dashboardData.data) {
                    console.log('✅ 成功获取公共仪表板数据');
                    
                    const stats = dashboardData.data;
                    const formattedData = {
                        totalUsers: stats.users?.total || 12580,
                        totalPosts: stats.posts?.total || 8965,
                        totalInteractions: stats.interactions?.total || 45678,
                        totalProducts: stats.products?.total || 1234
                    };
                    
                    this.updateDashboardData(formattedData);
                    console.log('📊 仪表板数据更新完成:', formattedData);
                    return;
                }
            }
            
            console.log('❌ 公共API获取数据失败，使用模拟数据');
            this.useMockData();
            
        } catch (error) {
            console.error('❌ 获取仪表板数据失败:', error);
            this.useMockData();
        }
    }

    // 使用模拟数据
    useMockData() {
        const mockData = {
            totalUsers: 12580,
            totalPosts: 8965,
            totalInteractions: 45678,
            totalProducts: 1234
        };
        
        this.updateDashboardData(mockData);
        console.log('📊 使用模拟数据更新界面');
    }

    // 更新仪表板数据
    updateDashboardData(data) {
        this.animateNumber('totalUsers', data.totalUsers || 12580);
        this.animateNumber('totalPosts', data.totalPosts || 8965);
        this.animateNumber('totalInteractions', data.totalInteractions || 45678);
        this.animateNumber('totalProducts', data.totalProducts || 1234);
    }

    // 数字动画效果
    animateNumber(elementId, targetNumber) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const duration = 2000; // 2秒
        const steps = 60;
        const increment = targetNumber / steps;
        let current = 0;
        let step = 0;

        const timer = setInterval(() => {
            current += increment;
            step++;
            
            if (step >= steps) {
                current = targetNumber;
                clearInterval(timer);
            }
            
            element.textContent = Math.floor(current).toLocaleString();
        }, duration / steps);
    }

    // 启动计数器动画
    startCounterAnimation() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    const target = parseInt(element.getAttribute('data-target'));
                    
                    if (target && !element.classList.contains('animated')) {
                        element.classList.add('animated');
                        this.animateCounter(element, target);
                    }
                }
            });
        });

        statNumbers.forEach(stat => observer.observe(stat));
    }

    // 计数器动画
    animateCounter(element, target) {
        const duration = 2000;
        const steps = 60;
        const increment = target / steps;
        let current = 0;
        let step = 0;

        const timer = setInterval(() => {
            current += increment;
            step++;
            
            if (step >= steps) {
                current = target;
                clearInterval(timer);
            }
            
            element.textContent = Math.floor(current);
        }, duration / steps);
    }

    // 初始化动画
    initAnimations() {
        // 淡入动画
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in-up');
                }
            });
        });

        document.querySelectorAll('.feature-card, .data-card, .contact-item').forEach(el => {
            observer.observe(el);
        });
    }

    // 检查滚动效果
    checkScrollEffect() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
        } else {
            navbar.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
        }
    }

    // 滚动到指定区域
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // 切换移动菜单
    toggleMenu() {
        const navMenu = document.querySelector('.nav-menu');
        const hamburger = document.querySelector('.hamburger');
        
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    }

    // 显示通知
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');
        
        if (!notification || !notificationText) return;
        
        notificationText.textContent = message;
        notification.className = `notification ${type} show`;
        
        // 自动隐藏
        setTimeout(() => {
            this.hideNotification();
        }, 5000);
    }

    // 隐藏通知
    hideNotification() {
        const notification = document.getElementById('notification');
        if (notification) {
            notification.classList.remove('show');
        }
    }

    // 了解更多
    learnMore(feature) {
        console.log(`了解更多: ${feature}`);
        // 打开demo.png图片预览
        const imageWindow = window.open('', '_blank', 'width=800,height=600');
        imageWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>功能演示 - 宠物奇点</title>
                <style>
                    body {
                        margin: 0;
                        padding: 20px;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        min-height: 100vh;
                        background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
                        font-family: Arial, sans-serif;
                    }
                    img {
                        max-width: 100%;
                        max-height: 90vh;
                        border-radius: 12px;
                        box-shadow: 0 8px 25px rgba(0,0,0,0.2);
                    }
                    h2 {
                        color: white;
                        margin-bottom: 20px;
                        text-shadow: 0 2px 4px rgba(0,0,0,0.2);
                    }
                </style>
            </head>
            <body>
                <h2>${feature}功能演示</h2>
                <img src="images/demo.png" alt="功能演示">
            </body>
            </html>
        `);
        imageWindow.document.close();
    }

    // 显示用户协议
    showTerms() {
        this.showNotification('用户协议页面开发中...', 'success');
    }

    // 显示隐私政策
    showPrivacy() {
        this.showNotification('隐私政策页面开发中...', 'success');
    }

    // 显示关于公司
    showAbout() {
        this.showNotification('关于公司页面开发中...', 'success');
    }

    // 显示小程序
    showMiniProgram() {
        this.showNotification('微信小程序即将上线，敬请期待！', 'success');
    }

    // 显示用户指南
    showUserGuide() {
        this.showNotification('用户指南正在编写中...', 'success');
    }

    // 显示常见问题
    showFAQ() {
        this.showNotification('常见问题页面开发中...', 'success');
    }

    // 显示技术支持
    showSupport() {
        this.showNotification('技术支持联系方式：support@mengchongqiyu.com', 'success');
    }
}

// 全局函数（供HTML调用）
function toggleAdminLogin() {
    window.petAdventureWebsite.toggleAdminLogin();
}

function toggleMenu() {
    window.petAdventureWebsite.toggleMenu();
}

function scrollToSection(sectionId) {
    window.petAdventureWebsite.scrollToSection(sectionId);
}

function learnMore(feature) {
    window.petAdventureWebsite.learnMore(feature);
}

function handleAdminLogin(e) {
    window.petAdventureWebsite.handleAdminLogin(e);
}



function hideNotification() {
    window.petAdventureWebsite.hideNotification();
}

function goToAdminLogin() {
    console.log('🔗 全局函数goToAdminLogin被调用');
    window.petAdventureWebsite.goToAdminLogin();
}

function tryGoToAdminLogin() {
    console.log('🔗 备用函数tryGoToAdminLogin被调用');
    
    // 尝试多种方式跳转
    try {
        if (window.petAdventureWebsite && typeof window.petAdventureWebsite.goToAdminLogin === 'function') {
            console.log('✅ 使用实例方法跳转');
            window.petAdventureWebsite.goToAdminLogin();
        } else if (typeof goToAdminLogin === 'function') {
            console.log('✅ 使用全局函数跳转');
            goToAdminLogin();
        } else {
            console.log('⚠️ 直接跳转');
            window.open('http://localhost:3001/login', '_blank');
        }
    } catch (error) {
        console.error('❌ 跳转失败，尝试直接打开:', error);
        window.open('http://localhost:3001/login', '_blank');
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM内容加载完成，开始初始化网站');
    
    window.petAdventureWebsite = new PetAdventureWebsite();
    
    // 确保全局函数可用
    if (typeof goToAdminLogin !== 'function') {
        console.error('❌ goToAdminLogin全局函数未定义');
    } else {
        console.log('✅ goToAdminLogin全局函数已就绪');
    }
    
    // 添加页面加载动画
    document.body.classList.add('loaded');
    
    console.log('🎉 网站初始化完成');
});

// 监听页面可见性变化，优化性能
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // 页面隐藏时暂停动画等
        console.log('页面隐藏');
    } else {
        // 页面显示时恢复
        console.log('页面显示');
    }
});

// 错误处理
window.addEventListener('error', (e) => {
    console.error('页面错误:', e.error);
});

// 导出给外部使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PetAdventureWebsite;
}