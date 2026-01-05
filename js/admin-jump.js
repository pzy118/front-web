// 管理员跳转脚本 - 简化版本
console.log('🔗 加载管理员跳转脚本');

// 主要的跳转函数 - 直接使用最可靠的方法
function tryGoToAdminLogin() {
    console.log('🚀 管理员按钮被点击，准备跳转...');
    
    // 显示提示
    try {
        // 尝试使用全局showNotification
        if (typeof showNotification === 'function') {
            showNotification('正在跳转到管理后台...', 'info');
        } else if (window.websiteInstance && typeof window.websiteInstance.showNotification === 'function') {
            window.websiteInstance.showNotification('正在跳转到管理后台...', 'info');
        } else {
            // 使用alert作为最后的备选
            alert('正在跳转到管理后台...');
        }
    } catch (e) {
        console.log('显示提示失败:', e);
        alert('正在跳转到管理后台...');
    }
    
    // 使用Vue管理后台（现在运行在3001端口）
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
    
    // 延迟显示成功提示
    setTimeout(() => {
        try {
            if (typeof showNotification === 'function') {
                showNotification('管理后台应该已在新标签页打开', 'success');
            } else if (window.websiteInstance && typeof window.websiteInstance.showNotification === 'function') {
                window.websiteInstance.showNotification('管理后台应该已在新标签页打开', 'success');
            } else {
                console.log('✅ 管理后台应该已在新标签页打开');
            }
        } catch (e) {
            console.log('显示成功提示失败:', e);
        }
    }, 500);
}

// 也创建原始函数以保持兼容性
function goToAdminLogin() {
    tryGoToAdminLogin();
}

// 添加备选事件监听器（作为 onclick 的备份）
// 现在使用直接链接方式，不再需要JavaScript事件监听器
// document.addEventListener('DOMContentLoaded', function() {
//     const adminBtn = document.getElementById('adminButton');
//     if (adminBtn) {
//         console.log('✅ 找到管理员按钮，添加备选事件监听器');
//         adminBtn.addEventListener('click', function(e) {
//             console.log('🔗 备选事件监听器被触发');
//             e.preventDefault();
//             e.stopPropagation();
//             tryGoToAdminLogin();
//         });
//     } else {
//         console.log('❌ 未找到管理员按钮');
//     }
// });

// 添加调试函数到全局
window.debugAdminButton = function() {
    console.log('🔍 调试管理员按钮');
    const adminBtn = document.getElementById('adminButton');
    if (adminBtn) {
        console.log('✅ 找到管理员按钮:', adminBtn);
        console.log('onclick属性:', adminBtn.onclick);
        console.log('事件监听器数量:', getEventListeners ? getEventListeners(adminBtn) : '需要开发者工具');
        
        // 测试直接调用
        console.log('🧪 测试直接调用tryGoToAdminLogin...');
        tryGoToAdminLogin();
    } else {
        console.log('❌ 未找到管理员按钮');
        
        // 尝试其他选择器
        const allNavBtns = document.querySelectorAll('.nav-btn');
        console.log('找到的.nav-btn元素:', allNavBtns.length);
        allNavBtns.forEach((btn, index) => {
            console.log(`按钮${index}:`, btn.textContent.trim(), btn);
        });
    }
};

console.log('✅ 管理员跳转函数已就绪');