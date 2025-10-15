// 学生教务系统主页面交互逻辑
class StudentDashboard {
    constructor() {
        this.baseURL = 'http://192.168.43.217:8080';
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadInitialData();
    }

    // 绑定事件
    bindEvents() {
        // 导航菜单点击效果
        const navItems = document.querySelectorAll('.nav-links li');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const page = e.currentTarget.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });
        
        // 卡片点击事件
        document.getElementById('course-card').addEventListener('click', () => {
            this.navigateToPage('course-selection');
        });
        
        document.getElementById('grade-card').addEventListener('click', () => {
            this.navigateToPage('grades');
        });
        
        document.getElementById('todo-card').addEventListener('click', () => {
            // 待办事项点击处理
            this.showTodoList();
        });
        
        document.getElementById('notice-card').addEventListener('click', () => {
            this.navigateToPage('notifications');
        });
        
        // 搜索功能
        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch(e.target.value);
            }
        });
        
        // 卡片悬停效果增强
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.boxShadow = '0 8px 15px rgba(0, 0, 0, 0.15)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.boxShadow = 'var(--shadow)';
            });
        });
    }

    // 页面导航
    navigateToPage(page) {
        console.log(`导航到页面: ${page}`);
        
        // 更新导航菜单激活状态
        const navItems = document.querySelectorAll('.nav-links li');
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-page') === page) {
                item.classList.add('active');
            }
        });

        // 实际项目中这里会进行页面跳转或加载对应内容
        switch(page) {
            case 'home':
                // 已经是首页，无需操作
                break;
            case 'profile':
                window.location.href = 'profile.html';
                break;
            case 'schedule':
                window.location.href = 'full-schedule.html';
                break;
            case 'grades':
                window.location.href = 'grades.html';
                break;
            case 'course-selection':
                window.location.href = 'course-selection.html';
                break;
            case 'exams':
                window.location.href = 'exams.html';
                break;
            case 'payment':
                window.location.href = 'payment.html';
                break;
            case 'settings':
                window.location.href = 'settings.html';
                break;
        }
    }

    // 加载初始数据
    async loadInitialData() {
        try {
            console.log('=== 开始加载初始数据 ===');
            
            // 检查token是否存在
            const token = this.getAuthToken();
            console.log('获取到的token:', token ? '存在' : '不存在');
            
            if (!token) {
                console.error('未找到认证token，请重新登录');
                this.redirectToLogin();
                return;
            }

            // 从后端加载所有数据
            const responseData = await this.fetchStudentIndexData();
            
            // 更新用户信息
            if (responseData.userInfo) {
                this.updateUserInfo(responseData.userInfo);
            }
            
            // 更新仪表板数据
            if (responseData.dashboard) {
                this.updateDashboard(responseData.dashboard);
            }
            
            // 更新课程表数据
            if (responseData.schedule) {
                const parsedSchedule = this.parseScheduleData(responseData.schedule);
                this.updateSchedule(parsedSchedule);
            }
            
            // 更新通知数据
            if (responseData.notifications) {
                this.updateNotifications(responseData.notifications);
            }
            
            console.log('=== 数据加载完成 ===');
            
        } catch (error) {
            console.error('加载数据失败:', error);
            this.showError('数据加载失败，请刷新页面重试');
        }
    }

    // 获取认证token（与login.js保持一致）- 修改：使用sessionStorage
    getAuthToken() {
        try {
            console.log('=== 开始获取token ===');
            
            // 检查sessionStorage中是否有token
            const tokenInfo = sessionStorage.getItem('access_token');
            console.log('sessionStorage中的token信息:', tokenInfo);
            
            if (!tokenInfo) {
                console.log('未找到token信息，检查localStorage...');
                // 检查localStorage作为备选
                const localStorageToken = localStorage.getItem('access_token');
                console.log('localStorage中的token信息:', localStorageToken);
                
                if (localStorageToken) {
                    console.log('在localStorage中找到token，迁移到sessionStorage');
                    sessionStorage.setItem('access_token', localStorageToken);
                    return this.getAuthToken(); // 递归调用
                }
                
                console.log('localStorage中也没有token');
                return null;
            }

            const parsedToken = JSON.parse(tokenInfo);
            console.log('解析后的token信息:', parsedToken);
            
            // 检查token是否过期
            const currentTime = new Date().getTime();
            const expiryTime = parsedToken.expiry;
            console.log('当前时间:', currentTime, '过期时间:', expiryTime);
            
            if (currentTime > expiryTime) {
                console.log('AccessToken已过期，需要重新登录');
                console.log('过期时间差:', (currentTime - expiryTime) / 1000, '秒');
                this.redirectToLogin();
                return null;
            }

            console.log('token有效，剩余时间:', (expiryTime - currentTime) / 1000, '秒');
            return parsedToken.accessToken;
            
        } catch (error) {
            console.error('获取AccessToken时出错:', error);
            this.clearTokens();
            return null;
        }
    }

    // 清除token（与login.js保持一致）- 修改：使用sessionStorage
    clearTokens() {
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user_info');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_info');
        console.log('所有Token已清除');
    }

    // 重定向到登录页面
    redirectToLogin() {
        this.showError('登录已过期，请重新登录');
        setTimeout(() => {
            window.location.href = '../login/login.html';
        }, 2000);
    }

    // 获取学生首页数据
    async fetchStudentIndexData() {
        try {
            const token = this.getAuthToken();
            if (!token) {
                throw new Error('未找到有效的认证token');
            }

            console.log('=== 开始请求学生首页数据 ===');
            console.log('请求URL:', `${this.baseURL}/Index/student`);
            console.log('使用的token:', token);
            
            const response = await fetch(`${this.baseURL}/Index/student`, {
                method: 'GET',
                headers: {
                    'Authorization': 'Bearer ' + token,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            console.log('=== 收到响应 ===');
            console.log('响应状态:', response.status, response.statusText);
            console.log('响应头:', Object.fromEntries(response.headers.entries()));
            
            if (!response.ok) {
                if (response.status === 401) {
                    console.log('❌ 401 Unauthorized - Token无效或已过期');
                    console.log('可能的原因:');
                    console.log('1. Token格式不正确');
                    console.log('2. Token已过期');
                    console.log('3. Token缺少必要的权限');
                    console.log('4. 后端验证失败');
                    
                    // 尝试获取响应体以获取更多错误信息
                    try {
                        const errorBody = await response.text();
                        console.log('错误响应体:', errorBody);
                    } catch (e) {
                        console.log('无法读取错误响应体:', e);
                    }
                    
                    this.redirectToLogin();
                    return this.getDefaultData();
                }
                throw new Error(`HTTP错误! 状态: ${response.status}`);
            }

            const data = await response.json();
            console.log('✅ 收到学生首页数据:', data);
            
            // 检查API响应是否成功
            if (data.code === 200 && data.success) {
                console.log('✅ API请求成功');
                return this.parseStudentIndexData(data);
            } else {
                console.log('❌ API返回错误状态:', data);
                throw new Error(`API返回错误: ${data.message || '未知错误'}`);
            }
        } catch (error) {
            console.error('❌ 获取学生首页数据失败:', error);
            console.error('错误详情:', {
                name: error.name,
                message: error.message,
                stack: error.stack
            });
            // 返回默认数据
            return this.getDefaultData();
        }
    }

    // 解析学生首页数据
    parseStudentIndexData(data) {
        console.log('=== 开始解析学生首页数据 ===');
        console.log('原始数据:', data);
        
        // 从sessionStorage获取用户基本信息
        const storedUserInfo = this.getStoredUserInfo();
        console.log('存储的用户信息:', storedUserInfo);
        
        const parsedData = {
            userInfo: {
                name: data.name || storedUserInfo.name || '张三',
                avatar: data.avatar || storedUserInfo.avatar || '张',
                college: data.college || storedUserInfo.college || '计算机科学与技术学院',
                grade: data.grade || storedUserInfo.grade || '2023级',
                studentId: data.studentId || storedUserInfo.studentId || '202301001'
            },
            dashboard: {
                courseCount: data.courseCount || 6,
                totalCredits: data.totalCredits || 18,
                averageGrade: data.averageGrade || 87.5,
                rank: data.rank || '15/120',
                todoCount: data.todoCount || 3,
                dueCount: data.dueCount || 2,
                noticeCount: data.noticeCount || 5,
                unreadCount: data.unreadCount || 2
            },
            schedule: data.schedule,
            notifications: data.notifications || [
                {
                    id: 1,
                    title: '关于期末考试安排的通知',
                    content: '本学期期末考试将于12月20日开始，请同学们提前做好准备。',
                    time: '2023-11-15',
                    type: 'important',
                    read: false
                },
                {
                    id: 2,
                    title: '下学期选课通知',
                    content: '下学期选课系统将于12月1日开放，请及时登录系统进行选课。',
                    time: '2023-11-10',
                    type: 'info',
                    read: true
                }
            ]
        };
        
        console.log('解析后的数据:', parsedData);
        return parsedData;
    }

    // 从sessionStorage获取存储的用户信息
    getStoredUserInfo() {
        try {
            const userInfo = sessionStorage.getItem('user_info');
            console.log('sessionStorage user_info:', userInfo);
            
            if (!userInfo) {
                console.log('sessionStorage中没有user_info，检查localStorage...');
                const localStorageUserInfo = localStorage.getItem('user_info');
                console.log('localStorage user_info:', localStorageUserInfo);
                
                if (localStorageUserInfo) {
                    console.log('在localStorage中找到user_info，迁移到sessionStorage');
                    sessionStorage.setItem('user_info', localStorageUserInfo);
                    return JSON.parse(localStorageUserInfo);
                }
                return {};
            }
            
            return JSON.parse(userInfo);
        } catch (error) {
            console.error('获取存储的用户信息时出错:', error);
            return {};
        }
    }

    // 获取默认数据（当API调用失败时使用）
    getDefaultData() {
        console.log('使用默认数据');
        const storedUserInfo = this.getStoredUserInfo();
        
        return {
            userInfo: {
                name: storedUserInfo.name || '张三',
                avatar: storedUserInfo.avatar || '张',
                college: storedUserInfo.college || '计算机科学与技术学院',
                grade: storedUserInfo.grade || '2023级',
                studentId: storedUserInfo.studentId || '202301001'
            },
            dashboard: {
                courseCount: 0,
                totalCredits: 0,
                averageGrade: 0,
                rank: '加载中',
                todoCount: 0,
                dueCount: 0,
                noticeCount: 0,
                unreadCount: 0
            },
            schedule: null,
            notifications: []
        };
    }

    // 解析课程表数据 - 适配您提供的格式
    parseScheduleData(scheduleData) {
        console.log('=== 开始解析课程表数据 ===');
        console.log('原始课程表数据:', scheduleData);
        
        if (!scheduleData) return [];
        
        const courses = [];
        
        // 定义时间段映射
        const timeSlots = {
            'class1': 0, // 08:00-09:40
            'class2': 1, // 10:00-11:40
            'class3': 2, // 14:00-15:40
            'class4': 3  // 16:00-17:40
        };
        
        // 定义星期映射
        const dayMapping = {
            'monday': 0,
            'tuesday': 1,
            'wednesday': 2,
            'thursday': 3,
            'friday': 4
        };
        
        // 遍历每一天
        for (const [dayName, daySchedule] of Object.entries(scheduleData)) {
            const dayIndex = dayMapping[dayName.toLowerCase()];
            console.log(`处理 ${dayName}, 索引: ${dayIndex}`);
            
            if (!dayIndex && dayIndex !== 0) continue;
            
            // 遍历每个时间段
            for (const [timeSlot, courseInfo] of Object.entries(daySchedule)) {
                const timeSlotIndex = timeSlots[timeSlot];
                console.log(`时间段 ${timeSlot}, 索引: ${timeSlotIndex}, 课程信息:`, courseInfo);
                
                if (timeSlotIndex !== undefined && courseInfo.Valid && courseInfo.String) {
                    const courseParts = courseInfo.String.split(',');
                    console.log('课程分割结果:', courseParts);
                    
                    if (courseParts.length >= 2) {
                        const course = {
                            day: dayIndex,
                            timeSlot: timeSlotIndex,
                            courseName: courseParts[0].trim(),
                            location: courseParts[1].trim(),
                            teacher: courseParts[2] ? courseParts[2].trim() : '教师信息待更新'
                        };
                        courses.push(course);
                        console.log('添加课程:', course);
                    }
                }
            }
        }
        
        console.log('解析后的课程数据:', courses);
        return courses;
    }

    // 更新用户信息
    updateUserInfo(userData) {
        console.log('更新用户信息:', userData);
        document.getElementById('user-avatar').textContent = userData.avatar;
        document.getElementById('welcome-message').textContent = `欢迎回来，${userData.name}同学！`;
        document.getElementById('user-info').textContent = `${userData.college} | ${userData.grade}`;
        
        // 更新页面标题
        document.title = `${userData.name} - 学生教务系统`;
    }

    // 更新仪表板数据
    updateDashboard(data) {
        console.log('更新仪表板数据:', data);
        document.getElementById('course-count').textContent = data.courseCount;
        document.getElementById('course-credits').textContent = `共${data.totalCredits}学分`;
        document.getElementById('average-grade').textContent = data.averageGrade;
        document.getElementById('grade-rank').textContent = `专业排名: ${data.rank}`;
        document.getElementById('todo-count').textContent = data.todoCount;
        document.getElementById('todo-due').textContent = `${data.dueCount}项即将到期`;
        document.getElementById('notice-count').textContent = data.noticeCount;
        document.getElementById('notice-unread').textContent = `${data.unreadCount}条未读`;
    }

    // 更新课程表
    updateSchedule(scheduleData) {
        console.log('更新课程表:', scheduleData);
        const scheduleBody = document.getElementById('schedule-body');
        
        // 清空现有课程（保留时间格子）
        const timeSlots = scheduleBody.querySelectorAll('tr');
        timeSlots.forEach(row => {
            const cells = row.querySelectorAll('td');
            for (let i = 1; i < cells.length; i++) {
                cells[i].innerHTML = '';
            }
        });
        
        // 填充课程数据
        scheduleData.forEach(course => {
            const row = timeSlots[course.timeSlot];
            if (row) {
                const cell = row.cells[course.day + 1]; // +1 跳过时间列
                const courseElement = document.createElement('div');
                courseElement.className = 'course';
                courseElement.innerHTML = `${course.courseName}<br>${course.location}`;
                courseElement.setAttribute('data-course', course.courseName);
                courseElement.addEventListener('click', () => {
                    this.showCourseDetail(course);
                });
                cell.appendChild(courseElement);
            }
        });

        // 如果没有课程数据，显示提示
        if (scheduleData.length === 0) {
            this.showScheduleEmptyState();
        }
    }

    // 显示课程表空状态
    showScheduleEmptyState() {
        console.log('显示课程表空状态');
        const scheduleBody = document.getElementById('schedule-body');
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="6" style="text-align: center; padding: 40px; color: var(--gray);">
                <i class="fas fa-calendar-times" style="font-size: 3rem; margin-bottom: 15px; display: block;"></i>
                <p>暂无课程安排数据</p>
            </td>
        `;
        scheduleBody.appendChild(emptyRow);
    }

    // 更新通知
    updateNotifications(notifications) {
        console.log('更新通知:', notifications);
        const notificationList = document.getElementById('notification-list');
        const emptyNotification = document.getElementById('notification-empty');
        
        if (notifications.length === 0) {
            emptyNotification.style.display = 'flex';
            return;
        }
        
        emptyNotification.style.display = 'none';
        notificationList.innerHTML = '';
        
        notifications.forEach(notice => {
            const li = document.createElement('li');
            li.className = 'notification-item';
            if (!notice.read) {
                li.style.fontWeight = 'bold';
            }
            
            li.innerHTML = `
                <div class="notification-icon">
                    <i class="fas fa-${this.getNotificationIcon(notice.type)}"></i>
                </div>
                <div class="notification-content">
                    <h4>${notice.title}</h4>
                    <p>${notice.content}</p>
                    <div class="notification-time">${notice.time}</div>
                </div>
            `;
            
            li.addEventListener('click', () => {
                this.showNotificationDetail(notice);
            });
            
            notificationList.appendChild(li);
        });
    }

    // 获取通知图标
    getNotificationIcon(type) {
        switch(type) {
            case 'important':
                return 'exclamation-circle';
            case 'event':
                return 'calendar-check';
            default:
                return 'info-circle';
        }
    }

    // 显示课程详情
    showCourseDetail(course) {
        alert(`课程详情:\n课程名称: ${course.courseName}\n上课地点: ${course.location}\n授课教师: ${course.teacher}\n时间: ${this.getTimeSlot(course.timeSlot)} ${this.getDayName(course.day)}`);
    }

    // 获取时间段
    getTimeSlot(slotIndex) {
        const timeSlots = [
            '08:00-09:40',
            '10:00-11:40',
            '14:00-15:40',
            '16:00-17:40'
        ];
        return timeSlots[slotIndex] || '未知时间';
    }

    // 获取星期名称
    getDayName(dayIndex) {
        const days = ['周一', '周二', '周三', '周四', '周五'];
        return days[dayIndex] || '未知日期';
    }

    // 显示通知详情
    showNotificationDetail(notice) {
        alert(`通知详情:\n标题: ${notice.title}\n内容: ${notice.content}\n时间: ${notice.time}\n类型: ${notice.type}`);
    }

    // 显示待办事项列表
    showTodoList() {
        alert('跳转到待办事项页面');
        // 实际项目中这里会跳转到待办事项页面
    }

    // 执行搜索
    performSearch(query) {
        if (query.trim()) {
            alert(`搜索: ${query}`);
            // 实际项目中这里会执行搜索逻辑
        }
    }

    // 显示错误信息
    showError(message) {
        console.error('显示错误信息:', message);
        // 实际项目中可以使用更优雅的错误提示方式
        
        // 创建错误提示元素
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--accent);
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: var(--shadow);
            z-index: 1000;
            max-width: 300px;
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        // 3秒后自动移除
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 3000);
    }

    // 手动刷新数据的方法（可用于调试）
    refreshData() {
        console.log('手动刷新数据');
        this.loadInitialData();
    }

    // 登出功能
    logout() {
        console.log('执行登出操作');
        this.clearTokens();
        sessionStorage.removeItem('savedCredentials');
        console.log('用户已登出，跳转到登录页面');
        window.location.href = '../login/login.html';
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    console.log('=== 学生主页初始化开始 ===');
    window.studentDashboard = new StudentDashboard();
    console.log('=== 学生主页初始化完成 ===');
});

// 导出供其他模块使用
window.StudentDashboard = StudentDashboard;

// 提供全局登出函数
window.logout = function() {
    console.log('调用全局登出函数');
    if (window.studentDashboard) {
        window.studentDashboard.logout();
    }
};

// 提供全局刷新数据函数
window.refreshDashboard = function() {
    console.log('调用全局刷新函数');
    if (window.studentDashboard) {
        window.studentDashboard.refreshData();
    }
};

// 调试函数：检查当前存储状态
window.checkStorageStatus = function() {
    console.log('=== 存储状态检查 ===');
    console.log('sessionStorage access_token:', sessionStorage.getItem('access_token'));
    console.log('sessionStorage user_info:', sessionStorage.getItem('user_info'));
    console.log('localStorage access_token:', localStorage.getItem('access_token'));
    console.log('localStorage user_info:', localStorage.getItem('user_info'));
    
    // 检查token详情
    try {
        const tokenInfo = sessionStorage.getItem('access_token');
        if (tokenInfo) {
            const parsed = JSON.parse(tokenInfo);
            console.log('Token详情:', parsed);
            console.log('Token剩余时间:', (parsed.expiry - new Date().getTime()) / 1000, '秒');
        }
    } catch (e) {
        console.log('解析token失败:', e);
    }
};