/**
 * API配置管理模块
 * 提供全局API地址配置和管理功能
 * 所有页面共享同一个API配置
 */
class ApiConfig {
    static STORAGE_KEY = 'globalApiUrl';
    static TIMESTAMP_KEY = 'globalApiUrlTimestamp';
    static DEFAULT_URL = 'http://192.168.1.117:8080';

    /**
     * 获取API地址
     * @returns {string} API地址
     */
    static getApiUrl() {
        const url = localStorage.getItem(this.STORAGE_KEY);
        return url || this.DEFAULT_URL;
    }

    /**
     * 保存API地址
     * @param {string} url API地址
     */
    static saveApiUrl(url) {
        if (!url) {
            throw new Error('API地址不能为空');
        }
        
        // 验证URL格式
        try {
            new URL(url);
        } catch (e) {
            throw new Error('API地址格式不正确');
        }
        
        localStorage.setItem(this.STORAGE_KEY, url);
        localStorage.setItem(this.TIMESTAMP_KEY, Date.now().toString());
        
        console.log('🔧 API配置已更新为:', url);
        console.log('⏰ 更新时间:', new Date().toLocaleString());
    }

    /**
     * 获取最后更新时间
     * @returns {number|null} 时间戳
     */
    static getLastUpdated() {
        const timestamp = localStorage.getItem(this.TIMESTAMP_KEY);
        return timestamp ? parseInt(timestamp) : null;
    }

    /**
     * 重置配置为默认值
     */
    static resetConfig() {
        localStorage.removeItem(this.STORAGE_KEY);
        localStorage.removeItem(this.TIMESTAMP_KEY);
        console.log('🔄 API配置已重置为默认值');
    }

    /**
     * 检查配置是否存在
     * @returns {boolean} 是否存在配置
     */
    static hasConfig() {
        return !!localStorage.getItem(this.STORAGE_KEY);
    }

    /**
     * 获取配置信息
     * @returns {object} 配置对象
     */
    static getConfigInfo() {
        const url = this.getApiUrl();
        const timestamp = this.getLastUpdated();
        
        try {
            const urlObj = new URL(url);
            return {
                url: url,
                hostname: urlObj.hostname,
                port: urlObj.port || '80',
                protocol: urlObj.protocol,
                hasConfig: this.hasConfig(),
                lastUpdated: timestamp,
                lastUpdatedFormatted: timestamp ? new Date(timestamp).toLocaleString() : null
            };
        } catch (e) {
            return {
                url: this.DEFAULT_URL,
                hostname: 'localhost',
                port: '8080',
                protocol: 'http:',
                hasConfig: false,
                lastUpdated: null,
                lastUpdatedFormatted: null,
                error: e.message
            };
        }
    }

    /**
     * 监听配置变化
     * @param {function} callback 回调函数
     */
    static onConfigChange(callback) {
        // 监听localStorage变化
        window.addEventListener('storage', (e) => {
            if (e.key === this.STORAGE_KEY || e.key === this.TIMESTAMP_KEY) {
                callback(this.getApiUrl(), this.getLastUpdated());
            }
        });

        // 监听自定义事件
        window.addEventListener('apiConfigChanged', (e) => {
            callback(e.detail.apiUrl, this.getLastUpdated());
        });

        // 监听页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                callback(this.getApiUrl(), this.getLastUpdated());
            }
        });
    }

    /**
     * 通知配置已更新
     * @param {string} newUrl 新的API地址
     */
    static notifyConfigChanged(newUrl = null) {
        const apiUrl = newUrl || this.getApiUrl();
        
        // 使用localStorage事件通知其他页面
        localStorage.setItem('apiConfigChanged', Date.now().toString());
        setTimeout(() => localStorage.removeItem('apiConfigChanged'), 100);
        
        // 触发自定义事件
        window.dispatchEvent(new CustomEvent('apiConfigChanged', {
            detail: { 
                apiUrl: apiUrl,
                timestamp: this.getLastUpdated()
            }
        }));
        
        console.log('📢 已通知其他页面API配置更新:', apiUrl);
    }

    /**
     * 验证API地址是否可达
     * @param {string} url API地址
     * @returns {Promise<boolean>} 是否可达
     */
    static async testConnection(url = null) {
        const apiUrl = url || this.getApiUrl();
        
        try {
            const response = await fetch(`${apiUrl}/api/admin/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username: 'test', password: 'test' }),
                timeout: 5000
            });
            
            // 401表示服务正常但需要认证
            return response.status === 401 || response.ok;
        } catch (error) {
            console.error('API连接测试失败:', error);
            return false;
        }
    }

    /**
     * 格式化API地址显示
     * @param {string} url API地址
     * @returns {string} 格式化后的地址
     */
    static formatUrl(url) {
        if (!url) return '未配置';
        
        try {
            const urlObj = new URL(url);
            return `${urlObj.protocol}//${urlObj.hostname}:${urlObj.port}`;
        } catch (e) {
            return url;
        }
    }
}

// 导出到全局作用域，供其他页面使用
window.ApiConfig = ApiConfig;

// 页面加载时输出当前配置信息
console.log('🔧 API配置模块已加载');
console.log('📍 当前API地址:', ApiConfig.getApiUrl());
console.log('📅 最后更新:', ApiConfig.getLastUpdated() ? new Date(ApiConfig.getLastUpdated()).toLocaleString() : '未设置');