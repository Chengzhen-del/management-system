// 整合后的 register.js - 个性化弹窗完整版本
document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const registerForm = document.getElementById('registerForm');
    const fullnameInput = document.getElementById('fullname');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const fullnameError = document.getElementById('fullnameError');
    const usernameError = document.getElementById('usernameError');
    const passwordError = document.getElementById('passwordError');
    const confirmPasswordError = document.getElementById('confirmPasswordError');
    const accountTypeOptions = document.querySelectorAll('.type-option');
    const agreeTermsCheckbox = document.getElementById('agreeTerms');
    const loginLink = document.querySelector('.login-link a');
    
    // 存储用户选择的账号类型
    let selectedAccountType = 'student'; // 默认选择学生
    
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

    // 显示个性化成功弹窗
    function showSuccessMessage(userData) {
        const popupContainer = document.getElementById('popup-container');
        
        const popupHTML = `
            <div class="custom-popup success-popup">
                <div class="popup-header">
                    <span class="popup-icon">🎉</span>
                    <h2 class="popup-title">注册成功</h2>
                </div>
                <div class="popup-content">
                    <div class="popup-message">
                        <strong>欢迎加入！</strong><br>
                        您的账号已成功创建
                    </div>
                    <div class="popup-user-info">
                        <div>👤 <strong>用户类型：</strong>${userData.accountTypeName}</div>
                        <div>📝 <strong>姓名：</strong>${userData.fullname}</div>
                        <div>🔑 <strong>用户名：</strong>${userData.username}</div>
                    </div>
                    <div style="color: #666; font-size: 14px; margin-top: 15px;">
                        ⏳ 即将跳转到登录页面...
                    </div>
                    <button class="popup-button" onclick="closePopup()" style="margin-top: 20px;">
                        确定
                    </button>
                </div>
            </div>
        `;
        
        popupContainer.innerHTML = popupHTML;
        popupContainer.style.display = 'flex';
        
        // 3秒后自动关闭并跳转到登录页面
        setTimeout(() => {
            closePopup();
            window.location.href = '../login/login.html';
        }, 3000);
    }

    // 显示个性化错误弹窗
    function showErrorMessage(message) {
        const popupContainer = document.getElementById('popup-container');
        
        // 根据错误类型选择不同的图标和标题
        let icon = '❌';
        let title = '注册失败';
        
        if (message.includes('账号已存在')) {
            icon = '👤';
            title = '账号已存在';
        } else if (message.includes('网络连接')) {
            icon = '🌐';
            title = '网络问题';
        } else if (message.includes('不能为空')) {
            icon = '📝';
            title = '输入不完整';
        } else if (message.includes('用户协议')) {
            icon = '📋';
            title = '需要同意协议';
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
                    <h2 class="popup-title">注册中</h2>
                </div>
                <div class="popup-content">
                    <div class="popup-message">
                        正在创建您的账号，请稍候...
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
        const inputs = [fullnameInput, usernameInput, passwordInput, confirmPasswordInput];
        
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
        // 更新输入框提示
        updateInputPlaceholders();
        // 创建弹窗容器
        createPopupContainer();
    }
    
    // 绑定所有事件监听器
    function bindEventListeners() {
        // 账号类型选择事件
        accountTypeOptions.forEach(option => {
            option.addEventListener('click', handleAccountTypeChange);
        });
        
        // 表单提交事件
        registerForm.addEventListener('submit', handleFormSubmit);
        
        // 实时输入验证
        fullnameInput.addEventListener('input', validateFullname);
        usernameInput.addEventListener('input', validateUsername);
        passwordInput.addEventListener('input', validatePassword);
        confirmPasswordInput.addEventListener('input', validateConfirmPassword);
        
        // 登录链接跳转功能
        if (loginLink) {
            loginLink.addEventListener('click', handleLoginLinkClick);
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
        fullnameError.style.display = 'none';
        usernameError.style.display = 'none';
        passwordError.style.display = 'none';
        confirmPasswordError.style.display = 'none';
        
        // 验证表单数据
        if (validateForm()) {
            // 获取用户提交的数据
            const userData = getUserData();
            
            // 处理注册数据
            processRegisterData(userData);
        }
    }
    
    // 获取用户提交的所有数据
    function getUserData() {
        return {
            accountType: selectedAccountType,
            accountTypeName: getAccountTypeName(selectedAccountType),
            fullname: fullnameInput.value.trim(),
            username: usernameInput.value.trim(),
            password: passwordInput.value,
            confirmPassword: confirmPasswordInput.value,
            agreeTerms: agreeTermsCheckbox ? agreeTermsCheckbox.checked : false,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };
    }
    
    // 处理注册数据
    function processRegisterData(userData) {
        console.log('=== 用户注册数据 ===');
        console.log('账号类型:', userData.accountTypeName);
        console.log('姓名:', userData.fullname);
        console.log('用户名:', userData.username);
        console.log('密码:', '*'.repeat(userData.password.length));
        console.log('同意协议:', userData.agreeTerms);
        console.log('提交时间:', new Date(userData.timestamp).toLocaleString());
        console.log('==================');
        
        // 发送数据到服务器
        sendToServer(userData);
    }
    
    // 发送数据到服务器
    function sendToServer(userData) {
        const apiUrl = getApiUrlByAccountType(userData.accountType);
        
        // 显示加载状态
        const submitButton = registerForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = '注册中...';
        submitButton.disabled = true;
        
        // 显示加载弹窗
        showLoadingPopup();
        
        console.log('发送注册请求到:', apiUrl);
        console.log('请求数据:', { 
            Character: userData.accountType,
            Name: userData.fullname,
            SID: userData.username,
            Password: '***'
        });
        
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
                Character: userData.accountType,
                Name: userData.fullname,
                SID: userData.username,
                Password: userData.password,
                timestamp: userData.timestamp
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
            
            // 先关闭加载弹窗，然后延迟显示结果弹窗
            setTimeout(() => {
                closePopup();
                setTimeout(() => {
                    handleServerResponse(data, userData);
                }, 300);
            }, 1000);
            
        })
        .catch(error => {
            console.error('发送数据到服务器时出错:', error);
            
            setTimeout(() => {
                closePopup();
                setTimeout(() => {
                    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
                        showErrorMessage('网络连接失败，请检查网络连接或服务器地址');
                    } else if (error.message.includes('CORS')) {
                        showErrorMessage('跨域请求被阻止，请联系管理员');
                    } else {
                        showErrorMessage('注册失败: ' + error.message);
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
            student: baseURL + '/Login/studentRegister',
            teacher: baseURL + '/Login/teacherRegister',
            admin: baseURL + '/Login/adminRegister'
        };
        
        return apiUrls[accountType] || baseURL + '/api/register';
    }
    
    // 处理服务器响应
    function handleServerResponse(response, userData) {
        console.log('处理服务器响应:', response);
        
        if (!response) {
            showErrorMessage('服务器返回空响应');
            return;
        }
        
        // 根据后端返回的code和success字段判断
        if (response.code === 200 && response.success === true) {
            // 注册成功
            console.log('注册成功，准备跳转');
            showSuccessMessage(userData);
        } else if (response.code === 400) {
            // 注册失败，根据message判断具体原因
            handleRegisterFailure(response);
        } else {
            // 其他未知错误
            const errorMsg = response.message || response.msg || '注册失败，请稍后重试';
            showErrorMessage(errorMsg);
        }
    }
    
    // 处理注册失败的各种情况
    function handleRegisterFailure(response) {
        const message = response.message || '';
        console.log('注册失败，错误信息:', message);
        
        if (message.includes('已存在') || message.includes('exists')) {
            showErrorMessage('账号已存在，请使用其他用户名');
        } else if (message.includes('输入不能为空')) {
            showErrorMessage('所有字段都不能为空');
        } else {
            // 其他400错误
            showErrorMessage(message || '注册失败，请检查输入信息');
        }
    }
    
    // 表单验证
    function validateForm() {
        const isFullnameValid = validateFullname();
        const isUsernameValid = validateUsername();
        const isPasswordValid = validatePassword();
        const isConfirmPasswordValid = validateConfirmPassword();
        const isAgreeTermsValid = validateAgreeTerms();
        
        return isFullnameValid && isUsernameValid && isPasswordValid && isConfirmPasswordValid && isAgreeTermsValid;
    }
    
    // 验证姓名
    function validateFullname() {
        const fullname = fullnameInput.value.trim();
        
        if (fullname.length === 0) {
            showError(fullnameError, '请输入姓名');
            return false;
        } else if (fullname.length < 2) {
            showError(fullnameError, '姓名至少需要2个字符');
            return false;
        } else if (!/^[\u4e00-\u9fa5a-zA-Z\s]+$/.test(fullname)) {
            showError(fullnameError, '姓名只能包含中文、英文字母和空格');
            return false;
        } else {
            hideError(fullnameError);
            return true;
        }
    }
    
    // 验证用户名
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
    
    // 验证密码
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
    
    // 验证确认密码
    function validateConfirmPassword() {
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        
        if (confirmPassword.length === 0) {
            showError(confirmPasswordError, '请确认密码');
            return false;
        } else if (password !== confirmPassword) {
            showError(confirmPasswordError, '两次输入的密码不一致');
            return false;
        } else {
            hideError(confirmPasswordError);
            return true;
        }
    }
    
    // 验证同意条款
    function validateAgreeTerms() {
        if (!agreeTermsCheckbox.checked) {
            showErrorMessage('请阅读并同意用户协议和隐私政策');
            return false;
        }
        return true;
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
    
    // 处理登录链接点击
    function handleLoginLinkClick(e) {
        e.preventDefault();
        
        // 添加简单的过渡效果
        const registerContainer = document.querySelector('.register-container');
        if (registerContainer) {
            registerContainer.style.opacity = '0.7';
            registerContainer.style.transition = 'opacity 0.3s ease';
        }
        
        // 延迟跳转以显示过渡效果
        setTimeout(function() {
            window.location.href = '../login/login.html';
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
    
    // 提供外部访问用户数据的函数（可选）
    window.getCurrentUserData = function() {
        return getUserData();
    };
    
    // 提供外部手动提交表单的函数（可选）
    window.submitRegisterForm = function() {
        handleFormSubmit(new Event('submit'));
    };

    // 提供全局关闭弹窗函数
    window.closePopup = closePopup;
    
    // 初始化应用
    init();
});