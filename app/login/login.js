// 整合后的 login.js - 个性化弹窗完整版本（带双Token处理）- 已根据后端返回修正
// 修改：使用sessionStorage替代localStorage，实现关闭页面后遗忘token
document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const usernameError = document.getElementById('usernameError');
    const passwordError = document.getElementById('passwordError');
    const accountTypeOptions = document.querySelectorAll('.type-option');
    const rememberCheckbox = document.getElementById('remember');
    const registerLink = document.querySelector('.register-link a');
    
    // 存储用户选择的账号类型
    let selectedAccountType = 'student'; // 默认选择学生
    
    // Token管理相关常量 - 修改：使用sessionStorage
    const ACCESS_TOKEN_KEY = 'access_token';
    const REFRESH_TOKEN_KEY = 'refresh_token';
    const TOKEN_EXPIRY_KEY = 'token_expiry';
    const USER_INFO_KEY = 'user_info';
    const TOKEN_REFRESH_BUFFER = 5 * 60 * 1000; // 5分钟缓冲时间

    // 创建个性化弹窗容器
    function createPopupContainer() {
        const popupContainer = document.createElement('div');
        popupContainer.id = 'popup-container';
        popupContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            backdrop-filter: blur(5px);
            animation: fadeIn 0.3s ease;
        `;
        document.body.appendChild(popupContainer);

        // 添加弹窗动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes slideIn {
                from { 
                    opacity: 0;
                    transform: translateY(-50px) scale(0.8);
                }
                to { 
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }
            
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-8px); }
                75% { transform: translateX(8px); }
            }
            
            @keyframes successPulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
            
            .custom-popup {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 20px;
                padding: 0;
                max-width: 400px;
                width: 90%;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                animation: slideIn 0.4s ease-out;
                overflow: hidden;
                border: 2px solid rgba(255, 255, 255, 0.2);
            }
            
            .popup-header {
                background: rgba(255, 255, 255, 0.1);
                padding: 20px;
                text-align: center;
                border-bottom: 1px solid rgba(255, 255, 255, 0.2);
            }
            
            .popup-icon {
                font-size: 48px;
                margin-bottom: 10px;
                display: block;
            }
            
            .popup-title {
                color: white;
                font-size: 24px;
                font-weight: bold;
                margin: 0;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            }
            
            .popup-content {
                padding: 30px;
                text-align: center;
                background: white;
            }
            
            .popup-message {
                color: #333;
                font-size: 16px;
                line-height: 1.6;
                margin-bottom: 25px;
            }
            
            .popup-user-info {
                background: #f8f9fa;
                padding: 15px;
                border-radius: 10px;
                margin: 15px 0;
                border-left: 4px solid #667eea;
            }
            
            .popup-button {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                padding: 12px 30px;
                border-radius: 25px;
                font-size: 16px;
                font-weight: bold;
                cursor: pointer;
                transition: all 0.3s ease;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
            }
            
            .popup-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
            }
            
            .error-popup {
                background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
            }
            
            .success-popup .popup-icon {
                animation: successPulse 0.6s ease-in-out 2;
            }
            
            .error-popup .popup-icon {
                animation: shake 0.5s ease-in-out;
            }
            
            .loading-popup {
                background: linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%);
            }
            
            @keyframes loadingBar {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(style);
    }

    // 双Token管理函数 - 已修正字段名 - 修改：使用sessionStorage
    function saveTokens(tokenData) {
        if (!tokenData || !tokenData.access_token || !tokenData.refresh_token) {
            console.error('无法保存token: token数据不完整', tokenData);
            return false;
        }

        try {
            // 注意：根据后端返回，token已经包含Bearer前缀，不需要再添加
            let accessToken = tokenData.access_token;
            
            // 计算token过期时间（使用后端返回的expires_in）
            const expiryTime = tokenData.expires_in 
                ? new Date().getTime() + (tokenData.expires_in * 1000)
                : new Date().getTime() + (30 * 60 * 1000); // 默认30分钟

            const tokenInfo = {
                accessToken: accessToken,
                refreshToken: tokenData.refresh_token,
                expiry: expiryTime,
                accountType: selectedAccountType,
                username: usernameInput.value.trim(),
                timestamp: new Date().getTime()
            };

            // 修改：使用sessionStorage替代localStorage，关闭页面后自动清除
            sessionStorage.setItem(ACCESS_TOKEN_KEY, JSON.stringify(tokenInfo));
            console.log('双Token已保存到会话存储（关闭页面后自动清除）');

            // 保存用户信息（不包含密码）
            if (tokenData.userInfo) {
                sessionStorage.setItem(USER_INFO_KEY, JSON.stringify(tokenData.userInfo));
            }

            return true;
        } catch (error) {
            console.error('保存token时出错:', error);
            return false;
        }
    }

    function getAccessToken() {
        try {
            const tokenInfo = sessionStorage.getItem(ACCESS_TOKEN_KEY);
            if (!tokenInfo) return null;

            const parsedToken = JSON.parse(tokenInfo);
            
            // 检查token是否过期
            if (new Date().getTime() > parsedToken.expiry) {
                console.log('AccessToken已过期，尝试刷新...');
                return refreshAccessToken();
            }

            return parsedToken.accessToken;
        } catch (error) {
            console.error('获取AccessToken时出错:', error);
            clearTokens();
            return null;
        }
    }

    function getRefreshToken() {
        try {
            const tokenInfo = sessionStorage.getItem(ACCESS_TOKEN_KEY);
            if (!tokenInfo) return null;

            const parsedToken = JSON.parse(tokenInfo);
            return parsedToken.refreshToken;
        } catch (error) {
            console.error('获取RefreshToken时出错:', error);
            return null;
        }
    }

    // 刷新AccessToken - 根据后端返回修正
    async function refreshAccessToken() {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
            console.log('没有可用的RefreshToken');
            clearTokens();
            return null;
        }

        try {
            console.log('正在刷新AccessToken...');
            
            const response = await fetch('http://192.168.43.217:8080/auth/refresh', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': refreshToken
                }
            });

            if (response.ok) {
                const data = await response.json();
                
                if (data.access_token) { // 修正字段名
                    // 保存新的token
                    const tokenInfo = JSON.parse(sessionStorage.getItem(ACCESS_TOKEN_KEY));
                    tokenInfo.accessToken = data.access_token; // 后端返回的已经包含Bearer
                    tokenInfo.expiry = new Date().getTime() + (data.expires_in || 30 * 60) * 1000;
                    tokenInfo.timestamp = new Date().getTime();
                    
                    sessionStorage.setItem(ACCESS_TOKEN_KEY, JSON.stringify(tokenInfo));
                    console.log('AccessToken刷新成功');
                    return tokenInfo.accessToken;
                }
            } else {
                console.log('Token刷新失败，需要重新登录');
                clearTokens();
                return null;
            }
        } catch (error) {
            console.error('刷新Token时出错:', error);
            clearTokens();
            return null;
        }
    }

    function clearTokens() {
        sessionStorage.removeItem(ACCESS_TOKEN_KEY);
        sessionStorage.removeItem(REFRESH_TOKEN_KEY);
        sessionStorage.removeItem(TOKEN_EXPIRY_KEY);
        sessionStorage.removeItem(USER_INFO_KEY);
        console.log('所有Token已清除');
    }

    function isTokenValid() {
        const token = getAccessToken();
        return token !== null;
    }

    function getUserInfo() {
        try {
            const userInfo = sessionStorage.getItem(USER_INFO_KEY);
            return userInfo ? JSON.parse(userInfo) : null;
        } catch (error) {
            console.error('获取用户信息时出错:', error);
            return null;
        }
    }

    // 自动登录检查 - 修改：由于使用sessionStorage，关闭页面后自动失效
    function checkAutoLogin() {
        if (isTokenValid()) {
            console.log('检测到有效token（当前会话），尝试自动登录...');
            const tokenInfo = JSON.parse(sessionStorage.getItem(ACCESS_TOKEN_KEY));
            const userInfo = getUserInfo();
            
            // 填充用户名和账号类型
            if (tokenInfo.username) {
                usernameInput.value = tokenInfo.username;
            }
            if (tokenInfo.accountType) {
                selectedAccountType = tokenInfo.accountType;
                updateAccountTypeUI();
            }
            
            // 自动登录
            performAutoLogin();
            return true;
        }
        return false;
    }

    function performAutoLogin() {
        const token = getAccessToken();
        if (!token) return;

        console.log('执行自动登录（当前会话有效）...');
        showLoadingPopup();

        // 模拟自动登录过程
        setTimeout(() => {
            closePopup();
            const userInfo = getUserInfo();
            const tokenInfo = JSON.parse(sessionStorage.getItem(ACCESS_TOKEN_KEY));
            
            showSuccessMessage({
                accountTypeName: getAccountTypeName(tokenInfo.accountType),
                username: tokenInfo.username,
                autoLogin: true
            });
        }, 1500);
    }

    // 显示个性化成功弹窗 - 修改：更新提示信息
    function showSuccessMessage(userData) {
        const popupContainer = document.getElementById('popup-container');
        
        const popupHTML = `
            <div class="custom-popup success-popup">
                <div class="popup-header">
                    <span class="popup-icon">🎉</span>
                    <h2 class="popup-title">${userData.autoLogin ? '自动登录成功' : '登录成功'}</h2>
                </div>
                <div class="popup-content">
                    <div class="popup-message">
                        <strong>欢迎回来！</strong><br>
                        ${userData.autoLogin ? '已通过token自动登录系统' : '您已成功登录系统'}
                    </div>
                    <div class="popup-user-info">
                        <div>👤 <strong>用户类型：</strong>${userData.accountTypeName}</div>
                        <div>📝 <strong>用户名：</strong>${userData.username}</div>
                        ${userData.autoLogin ? '<div>🔐 <strong>登录方式：</strong>Token自动登录</div>' : ''}
                        <div>⏰ <strong>Token有效期：</strong>当前会话（关闭页面后失效）</div>
                    </div>
                    <div style="color: #666; font-size: 14px; margin-top: 15px;">
                        ⏳ 页面即将跳转...
                    </div>
                    <button class="popup-button" onclick="closePopup()" style="margin-top: 20px;">
                        确定
                    </button>
                </div>
            </div>
        `;
        
        popupContainer.innerHTML = popupHTML;
        popupContainer.style.display = 'flex';
        
        // 3秒后自动关闭并跳转
        setTimeout(() => {
            closePopup();
            const redirectUrls = {
                student: '../stuhomepage/stuhomepage.html',
                teacher: '../homepage/teahomepage.html',
                admin: '../homepage/admhomepage.html'
            };
            const redirectUrl = redirectUrls[selectedAccountType] || '/dashboard.html';
            window.location.href = redirectUrl;
        }, 3000);
    }

    // 显示个性化错误弹窗
    function showErrorMessage(message) {
        const popupContainer = document.getElementById('popup-container');
        
        // 根据错误类型选择不同的图标和标题
        let icon = '❌';
        let title = '登录失败';
        
        if (message.includes('账号不存在')) {
            icon = '🔍';
            title = '账号未找到';
        } else if (message.includes('密码错误')) {
            icon = '🔐';
            title = '密码错误';
        } else if (message.includes('不能为空')) {
            icon = '📝';
            title = '输入不完整';
        } else if (message.includes('网络连接')) {
            icon = '🌐';
            title = '网络问题';
        } else if (message.includes('Token')) {
            icon = '🔑';
            title = 'Token错误';
        }
        
        const popupHTML = `
            <div class="custom-popup error-popup">
                <div class="popup-header">
                    <span class="popup-icon">${icon}</span>
                    <h2 class="popup-title">${title}</h2>
                </div>
                <div class="popup-content">
                    <div class="popup-message">
                        ${message}
                    </div>
                    <div style="color: #666; font-size: 14px; margin: 20px 0;">
                        💡 请检查您的输入后重试
                    </div>
                    <button class="popup-button" onclick="closePopup()">
                        重新尝试
                    </button>
                </div>
            </div>
        `;
        
        popupContainer.innerHTML = popupHTML;
        popupContainer.style.display = 'flex';
        
        // 添加震动效果到输入框
        addShakeEffect();
    }

    // 显示加载弹窗
    function showLoadingPopup() {
        const popupContainer = document.getElementById('popup-container');
        
        const popupHTML = `
            <div class="custom-popup loading-popup">
                <div class="popup-header">
                    <span class="popup-icon">⏳</span>
                    <h2 class="popup-title">登录中</h2>
                </div>
                <div class="popup-content">
                    <div class="popup-message">
                        正在验证您的信息，请稍候...
                    </div>
                    <div style="margin: 20px 0;">
                        <div style="width: 100%; height: 4px; background: #e0e0e0; border-radius: 2px; overflow: hidden;">
                            <div style="width: 100%; height: 100%; background: linear-gradient(90deg, #4ecdc4, #44a08d); animation: loadingBar 2s infinite;"></div>
                        </div>
                    </div>
                    <div style="color: #666; font-size: 12px;">
                        这通常只需要几秒钟时间
                    </div>
                </div>
            </div>
        `;
        
        popupContainer.innerHTML = popupHTML;
        popupContainer.style.display = 'flex';
    }

    // 关闭弹窗
    function closePopup() {
        const popupContainer = document.getElementById('popup-container');
        if (popupContainer) {
            popupContainer.style.animation = 'fadeIn 0.3s ease reverse';
            setTimeout(() => {
                popupContainer.style.display = 'none';
            }, 300);
        }
    }

    // 添加震动效果到输入框
    function addShakeEffect() {
        const inputs = [usernameInput, passwordInput];
        
        inputs.forEach(input => {
            if (input) {
                input.style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => {
                    input.style.animation = '';
                }, 500);
            }
        });
    }
    
    // 初始化函数
    function init() {
        // 绑定事件监听器
        bindEventListeners();
        // 创建弹窗容器
        createPopupContainer();
        // 检查自动登录 - 修改：由于使用sessionStorage，只在当前会话有效
        setTimeout(() => {
            if (!checkAutoLogin()) {
                // 如果没有自动登录，恢复保存的登录信息
                restoreSavedCredentials();
                updateInputPlaceholders();
            }
        }, 500);
    }
    
    // 绑定所有事件监听器
    function bindEventListeners() {
        // 账号类型选择事件
        accountTypeOptions.forEach(option => {
            option.addEventListener('click', handleAccountTypeChange);
        });
        
        // 表单提交事件
        loginForm.addEventListener('submit', handleFormSubmit);
        
        // 实时输入验证
        usernameInput.addEventListener('input', validateUsername);
        passwordInput.addEventListener('input', validatePassword);
        
        // 记住密码复选框变化事件
        if (rememberCheckbox) {
            rememberCheckbox.addEventListener('change', handleRememberChange);
        }
        
        // 注册链接跳转功能
        if (registerLink) {
            registerLink.addEventListener('click', handleRegisterLinkClick);
        }
    }
    
    // 处理账号类型变化
    function handleAccountTypeChange() {
        // 移除所有选项的active类
        accountTypeOptions.forEach(opt => opt.classList.remove('active'));
        
        // 给当前选项添加active类
        this.classList.add('active');
        
        // 更新选中的账号类型
        selectedAccountType = this.getAttribute('data-type');
        
        // 更新输入框提示
        updateInputPlaceholders();
        
        console.log(`账号类型已切换为: ${getAccountTypeName(selectedAccountType)}`);
    }
    
    // 更新输入框提示文本
    function updateInputPlaceholders() {
        const usernamePlaceholders = {
            student: '请输入学号',
            teacher: '请输入工号',
            admin: '请输入管理员账号'
        };
        
        usernameInput.placeholder = usernamePlaceholders[selectedAccountType] || '请输入用户名';
    }
    
    // 处理表单提交
    function handleFormSubmit(event) {
        event.preventDefault();
        
        // 重置错误信息
        usernameError.style.display = 'none';
        passwordError.style.display = 'none';
        
        // 验证表单数据
        if (validateForm()) {
            // 获取用户提交的数据
            const userData = getUserData();
            
            // 处理登录数据
            processLoginData(userData);
        }
    }
    
    // 获取用户提交的所有数据
    function getUserData() {
        return {
            accountType: selectedAccountType,
            accountTypeName: getAccountTypeName(selectedAccountType),
            username: usernameInput.value.trim(),
            password: passwordInput.value,
            remember: rememberCheckbox ? rememberCheckbox.checked : false,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };
    }
    
    // 处理登录数据
    function processLoginData(userData) {
        console.log('=== 用户登录数据 ===');
        console.log('账号类型:', userData.accountTypeName);
        console.log('用户名:', userData.username);
        console.log('密码:', '*'.repeat(userData.password.length));
        console.log('记住密码:', userData.remember);
        console.log('提交时间:', new Date(userData.timestamp).toLocaleString());
        console.log('==================');
        
        // 修改：由于使用sessionStorage，记住密码功能只保存到当前会话
        if (userData.remember && rememberCheckbox) {
            saveCredentials(userData);
        } else {
            clearSavedCredentials();
        }
        
        // 发送数据到服务器
        sendToServer(userData);
    }
    
    // 发送数据到服务器 - 修复弹窗显示时间问题
    function sendToServer(userData) {
        const apiUrl = getApiUrlByAccountType(userData.accountType);
        
        // 显示加载状态
        const submitButton = loginForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = '登录中...';
        submitButton.disabled = true;
        
        // 显示加载弹窗
        showLoadingPopup();
        
        console.log('发送登录请求到:', apiUrl);
        console.log('请求数据:', { sid: userData.username, password: '***' });
        
        // 跨域请求配置
        fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            mode: 'cors',
            credentials: 'include',
            body: JSON.stringify({
                sid: userData.username,
                password: userData.password
            })
        })
        .then(response => {
            console.log('收到响应，状态码:', response.status);
            
            if (!response.ok && response.status !== 400) {
                throw new Error(`HTTP错误! 状态: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('服务器响应数据:', data);
            
            // 先关闭加载弹窗，然后延迟显示结果弹窗，让用户能看到加载过程
            setTimeout(() => {
                closePopup();
                // 再延迟一点显示结果，让关闭动画完成
                setTimeout(() => {
                    handleServerResponse(data, userData);
                }, 300);
            }, 1000); // 至少显示1秒加载动画
            
        })
        .catch(error => {
            console.error('发送数据到服务器时出错:', error);
            
            // 同样给加载弹窗足够的显示时间
            setTimeout(() => {
                closePopup();
                setTimeout(() => {
                    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
                        showErrorMessage('网络连接失败，请检查网络连接或服务器地址');
                    } else if (error.message.includes('CORS')) {
                        showErrorMessage('跨域请求被阻止，请联系管理员');
                    } else {
                        showErrorMessage('登录失败: ' + error.message);
                    }
                }, 300);
            }, 1000);
        })
        .finally(() => {
            // 恢复按钮状态
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        });
    }

    // 根据账号类型获取API地址
    function getApiUrlByAccountType(accountType) {
        const baseURL = 'http://192.168.43.217:8080';
        const apiUrls = {
            student: baseURL + '/Login/student',
            teacher: baseURL + '/Login/teacher',
            admin: baseURL + '/Login/admin'
        };
        
        return apiUrls[accountType] || baseURL + '/api/login';
    }
    
    // 处理服务器响应 - 修改为处理双token，根据后端返回修正
    function handleServerResponse(response, userData) {
        console.log('处理服务器响应:', response);
        
        if (!response) {
            showErrorMessage('服务器返回空响应');
            return;
        }
        
        // 根据后端返回的code字段判断 - 修正判断逻辑
        if (response.code === 200) {
            // 登录成功，处理双token
            handleLoginSuccess(response, userData);
        } else if (response.code === 400) {
            // 登录失败，根据message判断具体原因
            handleLoginFailure(response);
        } else {
            // 其他未知错误
            const errorMsg = response.message || response.msg || '登录失败，请稍后重试';
            showErrorMessage(errorMsg);
        }
    }
    
    // 处理登录成功，保存双token - 根据后端返回修正字段名
    function handleLoginSuccess(response, userData) {
        console.log('登录成功，处理双token');
        
        // 提取双token信息 - 修正字段名
        const tokenData = {
            access_token: response.data.access_token, // 修正字段名
            refresh_token: response.data.refresh_token, // 修正字段名
            expires_in: response.data.expires_in || 30 * 60, // 30分钟（秒）
            message: response.data.message,
            userInfo: {
                username: userData.username,
                accountType: userData.accountType,
                name: userData.username
            }
        };

        // 保存双token
        if (saveTokens(tokenData)) {
            showSuccessMessage({
                accountTypeName: getAccountTypeName(userData.accountType),
                username: userData.username
            });
        } else {
            showErrorMessage('登录成功但保存token失败，请重新登录');
        }
    }
    
    // 处理登录失败的各种情况
    function handleLoginFailure(response) {
        const message = response.message || '';
        console.log('登录失败，错误信息:', message);
        
        if (message.includes('no rows in result set')) {
            showErrorMessage('账号不存在，请检查用户名或注册新账号');
        } else if (message.includes('输入不能为空')) {
            showErrorMessage('用户名和密码不能为空');
        } else if (message.includes('密码错误')) {
            showErrorMessage('密码错误，请重新输入');
        } else {
            // 其他400错误
            showErrorMessage(message || '登录失败，请检查输入信息');
        }
    }
    
    // 表单验证
    function validateForm() {
        const isUsernameValid = validateUsername();
        const isPasswordValid = validatePassword();
        
        return isUsernameValid && isPasswordValid;
    }
    
    // 验证用户名 - 使用与注册页面相同的规则
    function validateUsername() {
        const username = usernameInput.value.trim();
        
        if (username.length === 0) {
            showError(usernameError, '请输入用户名');
            return false;
        } else if (username.length < 4 || username.length > 16) {
            showError(usernameError, '用户名长度应为4-16位');
            return false;
        } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            showError(usernameError, '用户名只能包含字母、数字和下划线');
            return false;
        } else {
            hideError(usernameError);
            return true;
        }
    }
    
    // 验证密码 - 使用与注册页面相同的规则
    function validatePassword() {
        const password = passwordInput.value;
        
        if (password.length === 0) {
            showError(passwordError, '请输入密码');
            return false;
        } else if (password.length < 8) {
            showError(passwordError, '密码长度至少8位');
            return false;
        } else if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
            showError(passwordError, '密码必须包含字母和数字');
            return false;
        } else {
            hideError(passwordError);
            return true;
        }
    }
    
    // 显示错误信息
    function showError(errorElement, message) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    
    // 隐藏错误信息
    function hideError(errorElement) {
        errorElement.style.display = 'none';
    }
    
    // 获取账号类型名称
    function getAccountTypeName(type) {
        const typeNames = {
            student: '学生',
            teacher: '教师',
            admin: '管理员'
        };
        
        return typeNames[type] || '用户';
    }
    
    // 保存登录信息到会话存储（包含密码）- 修改：使用sessionStorage
    function saveCredentials(userData) {
        const credentials = {
            username: userData.username,
            password: userData.password,
            accountType: userData.accountType,
            timestamp: new Date().getTime()
        };
        
        sessionStorage.setItem('savedCredentials', JSON.stringify(credentials));
        console.log('登录信息（包含密码）已保存到会话存储（关闭页面后清除）');
    }

    // 从会话存储恢复登录信息 - 修改：使用sessionStorage
    function restoreSavedCredentials() {
        const saved = sessionStorage.getItem('savedCredentials');
        
        if (saved) {
            try {
                const credentials = JSON.parse(saved);
                
                // 检查是否在当前会话内保存的（24小时内）
                const oneDay = 24 * 60 * 60 * 1000;
                if (new Date().getTime() - credentials.timestamp < oneDay) {
                    usernameInput.value = credentials.username;
                    
                    // 恢复密码
                    if (credentials.password) {
                        passwordInput.value = credentials.password;
                    }
                    
                    selectedAccountType = credentials.accountType;
                    if (rememberCheckbox) {
                        rememberCheckbox.checked = true;
                    }
                    
                    // 更新账号类型选择UI
                    updateAccountTypeUI();
                    
                    console.log('已恢复保存的登录信息（当前会话有效）');
                } else {
                    // 超过一天，清除保存的信息
                    clearSavedCredentials();
                }
            } catch (error) {
                console.error('恢复登录信息时出错:', error);
                clearSavedCredentials();
            }
        }
    }
    
    // 更新账号类型选择UI
    function updateAccountTypeUI() {
        accountTypeOptions.forEach(option => {
            option.classList.remove('active');
            if (option.getAttribute('data-type') === selectedAccountType) {
                option.classList.add('active');
            }
        });
        updateInputPlaceholders();
    }
    
    // 清除保存的登录信息 - 修改：使用sessionStorage
    function clearSavedCredentials() {
        sessionStorage.removeItem('savedCredentials');
        if (rememberCheckbox) {
            rememberCheckbox.checked = false;
        }
    }
    
    // 处理记住密码复选框变化
    function handleRememberChange() {
        if (!this.checked) {
            clearSavedCredentials();
        }
    }
    
    // 处理注册链接点击
    function handleRegisterLinkClick(e) {
        e.preventDefault();
        
        // 添加简单的过渡效果
        const loginContainer = document.querySelector('.login-container');
        if (loginContainer) {
            loginContainer.style.opacity = '0.7';
            loginContainer.style.transition = 'opacity 0.3s ease';
        }
        
        // 延迟跳转以显示过渡效果
        setTimeout(function() {
            window.location.href = '../register/register.html';
        }, 300);
    }

    // 添加点击弹窗背景关闭功能
    document.addEventListener('click', function(e) {
        if (e.target.id === 'popup-container') {
            closePopup();
        }
    });

    // 添加ESC键关闭弹窗功能
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closePopup();
        }
    });
    
    // 提供外部访问用户数据的函数
    window.getCurrentUserData = function() {
        return getUserData();
    };
    
    // 提供外部手动提交表单的函数
    window.submitLoginForm = function() {
        handleFormSubmit(new Event('submit'));
    };

    // 提供全局关闭弹窗函数
    window.closePopup = closePopup;

    // 提供token管理函数的全局访问
    window.getAuthToken = getAccessToken;
    window.getRefreshToken = getRefreshToken;
    window.refreshToken = refreshAccessToken;
    window.isLoggedIn = isTokenValid;
    window.logout = function() {
        clearTokens();
        clearSavedCredentials();
        console.log('用户已登出，关闭页面后所有信息将被清除');
    };
    
    // 初始化应用
    init();
});