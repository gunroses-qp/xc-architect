// 信创系统架构测试系统 - 完整JavaScript代码
// 状态管理
let state = {
    questions: [],
    currentQuestionIndex: 0,
    answers: {},
    timer: 60 * 60, // 60分钟
    timerRunning: true,
    timerInterval: null,
    testStarted: false
};

// DOM元素
const elements = {
    // 主容器
    questionContainer: document.getElementById('question-container'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn'),
    submitBtn: document.getElementById('submit-btn'),
    currentPage: document.getElementById('current-page'),
    totalPages: document.getElementById('total-pages'),
    
    // 计时器
    timer: document.getElementById('timer'),
    resetTimerBtn: document.getElementById('reset-timer'),
    pauseTimerBtn: document.getElementById('pause-timer'),
    
    // 结果模态框
    resultModal: document.getElementById('result-modal'),
    finalScore: document.getElementById('final-score'),
    singleScore: document.getElementById('single-score'),
    multiScore: document.getElementById('multi-score'),
    judgeScore: document.getElementById('judge-score'),
    fillScore: document.getElementById('fill-score'),
    totalScore: document.getElementById('total-score'),
    scoreStatus: document.getElementById('score-status'),
    reviewBtn: document.getElementById('review-btn'),
    restartBtn: document.getElementById('restart-btn'),
    
    // 导航按钮容器
    singleButtons: document.getElementById('single-buttons'),
    multiButtons: document.getElementById('multi-buttons'),
    judgeButtons: document.getElementById('judge-buttons'),
    fillButtons: document.getElementById('fill-buttons')
};

// 初始化应用
async function init() {
    try {
        // 加载题目数据
        await loadQuestions();
        
        // 设置事件监听器
        setupEventListeners();
        
        // 初始化界面
        updateNavigationButtons();
        updateProgress();
        createNavigationButtons();
        
        // 渲染第一题
        renderQuestion();
        
        // 开始计时
        startTimer();
        
        // 标记测试开始
        state.testStarted = true;
        
        console.log('测试系统初始化完成');
    } catch (error) {
        console.error('初始化失败:', error);
        showError('系统初始化失败，请刷新页面重试');
    }
}

// 加载题目数据
async function loadQuestions() {
    try {
        // 尝试从API加载数据
        console.log('正在加载题目数据...');
        
        const response = await fetch('/api/questions', {
            headers: {
                'Cache-Control': 'no-cache'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.success && Array.isArray(data.data)) {
                state.questions = data.data;
                console.log(`成功加载 ${state.questions.length} 道题目`);
            } else {
                throw new Error('API返回的数据格式错误');
            }
        } else {
            throw new Error(`API请求失败: ${response.status}`);
        }
    } catch (error) {
        console.warn('从API加载题目失败，使用内置数据:', error);
        
        // 使用内置的完整数据
        state.questions = getCompleteQuestionsData();
        console.log(`使用内置数据: ${state.questions.length} 道题目`);
    }
    
    // 更新总页数
    elements.totalPages.textContent = state.questions.length;
    
    // 如果没有题目，显示错误
    if (state.questions.length === 0) {
        showError('无法加载题目数据，请检查网络连接或刷新页面');
        return;
    }
}

// 获取内置的完整题目数据
function getCompleteQuestionsData() {
    // 单选题 1-30
    const singleChoiceQuestions = [
        {
            id: 1,
            type: 'single',
            text: '信创主流厂商智能设备产品在以下哪个应用场景中广泛使用？',
            options: ['工业机器人质检', '个人健身追踪', '社交网络推荐', '在线广告投放'],
            correctAnswer: 'A',
            score: 1.5,
            category: '信创智能设备',
            difficulty: '中等'
        },
        {
            id: 2,
            type: 'single',
            text: '大数据概念中，"4V"特征不包括以下哪项？',
            options: ['大量（Volume）', '高速（Velocity）', '虚拟（Virtual）', '多样（Variety）'],
            correctAnswer: 'C',
            score: 1.5,
            category: '大数据',
            difficulty: '简单'
        },
        {
            id: 3,
            type: 'single',
            text: '大数据关键技术中，用于分布式存储的系统是什么？',
            options: ['Excel', 'Hadoop', 'PowerPoint', 'MySQL'],
            correctAnswer: 'B',
            score: 1.5,
            category: '大数据',
            difficulty: '中等'
        },
        {
            id: 4,
            type: 'single',
            text: '基于信创平台与大数据技术的适配现状，主要挑战是什么？',
            options: ['数据量过小', '硬件兼容性和性能优化', '用户界面设计', '网络带宽不足'],
            correctAnswer: 'B',
            score: 1.5,
            category: '信创大数据',
            difficulty: '中等'
        },
        {
            id: 5,
            type: 'single',
            text: '信创主流厂商大数据产品在以下哪个应用场景中典型？',
            options: ['智慧城市交通管理', '个人日记记录', '单机游戏', '电子邮件服务'],
            correctAnswer: 'A',
            score: 1.5,
            category: '信创大数据',
            difficulty: '简单'
        },
        {
            id: 6,
            type: 'single',
            text: '移动互联网概念中，其区别于传统互联网的主要特征是什么？',
            options: ['固定位置访问', '基于无线网络的移动性', '仅支持语音通信', '无需智能设备'],
            correctAnswer: 'B',
            score: 1.5,
            category: '移动互联网',
            difficulty: '简单'
        },
        {
            id: 7,
            type: 'single',
            text: '无线通信关键技术中，5G的核心优势不包括以下哪项？',
            options: ['高延迟', '大连接数', '高速率', '低功耗'],
            correctAnswer: 'A',
            score: 1.5,
            category: '移动互联网',
            difficulty: '中等'
        },
        {
            id: 8,
            type: 'single',
            text: '信创主流厂商移动互联网终端设备在以下哪个应用场景中突出？',
            options: ['政务移动办公终端', '家用电视', '台式电脑', '传统电话'],
            correctAnswer: 'A',
            score: 1.5,
            category: '信创移动终端',
            difficulty: '简单'
        },
        {
            id: 9,
            type: 'single',
            text: 'CPU基本知识中，CPU的主要功能是什么？',
            options: ['存储数据', '执行指令和处理数据', '显示图像', '网络传输'],
            correctAnswer: 'B',
            score: 1.5,
            category: 'CPU',
            difficulty: '简单'
        },
        {
            id: 10,
            type: 'single',
            text: 'CPU发展历程中，从单核向多核演变的驱动力是什么？',
            options: ['降低功耗', '提高并行处理能力', '减小芯片尺寸', '简化指令集'],
            correctAnswer: 'B',
            score: 1.5,
            category: 'CPU',
            difficulty: '中等'
        },
        {
            id: 11,
            type: 'single',
            text: 'CPU性能衡量指标中，IPC（Instructions Per Cycle）表示什么？',
            options: ['每周期执行指令数', '总功耗', '时钟频率', '缓存大小'],
            correctAnswer: 'A',
            score: 1.5,
            category: 'CPU',
            difficulty: '中等'
        },
        {
            id: 12,
            type: 'single',
            text: '信创主流厂商CPU的技术架构中，以下哪项是中国自主研发的指令集？',
            options: ['x86', 'ARM', 'RISC-V', 'LoongArch'],
            correctAnswer: 'D',
            score: 1.5,
            category: '信创CPU',
            difficulty: '中等'
        },
        {
            id: 13,
            type: 'single',
            text: '终端及服务器基本知识中，服务器的主要作用是什么？',
            options: ['个人娱乐', '集中提供网络服务', '移动通信', '图形渲染'],
            correctAnswer: 'B',
            score: 1.5,
            category: '服务器',
            difficulty: '简单'
        },
        {
            id: 14,
            type: 'single',
            text: '基于信创平台的终端全栈架构，核心组件不包括以下哪项？',
            options: ['操作系统', '数据库', '用户键盘', '中间件'],
            correctAnswer: 'C',
            score: 1.5,
            category: '信创终端',
            difficulty: '简单'
        },
        {
            id: 15,
            type: 'single',
            text: '信创主流厂商终端及服务器产品在以下哪个应用场景中常见？',
            options: ['企业级数据中心', '家庭路由器', '智能手机', '数码相机'],
            correctAnswer: 'A',
            score: 1.5,
            category: '信创服务器',
            difficulty: '简单'
        },
        {
            id: 16,
            type: 'single',
            text: '存储基本知识中，RAM（随机存取存储器）的主要特点是什么？',
            options: ['永久保存数据', '断电后数据丢失', '只读存储', '低速访问'],
            correctAnswer: 'B',
            score: 1.5,
            category: '存储',
            difficulty: '简单'
        },
        {
            id: 17,
            type: 'single',
            text: '数据存储设备发展现状中，SSD相比HDD的优势是什么？',
            options: ['更低成本', '更高读写速度', '更大容量', '更易损坏'],
            correctAnswer: 'B',
            score: 1.5,
            category: '存储',
            difficulty: '简单'
        },
        {
            id: 18,
            type: 'single',
            text: '常见存储方式中，SAN（存储区域网络）的部署方式适用于什么环境？',
            options: ['个人电脑', '高性能企业数据中心', '移动设备', '嵌入式系统'],
            correctAnswer: 'B',
            score: 1.5,
            category: '存储',
            difficulty: '中等'
        },
        {
            id: 19,
            type: 'single',
            text: '信创主流厂商存储产品在以下哪个应用场景中典型？',
            options: ['政府数据备份系统', '个人相册', '社交媒体缓存', '游戏存档'],
            correctAnswer: 'A',
            score: 1.5,
            category: '信创存储',
            difficulty: '简单'
        },
        {
            id: 20,
            type: 'single',
            text: '操作系统基本知识中，操作系统的核心功能是什么？',
            options: ['硬件管理并提供用户接口', '数据加密', '网络路由', '应用软件开发'],
            correctAnswer: 'A',
            score: 1.5,
            category: '操作系统',
            difficulty: '简单'
        },
        {
            id: 21,
            type: 'single',
            text: '如果同一资源在同一时间被分配至两个甚至多个活动，或者共享或关键资源的分配超出了最大可用数量或特定可用时间，在这种情况下，应该( )。',
            options: ['赶进度', '使用蒙特卡洛方法', '进行快速跟进', '进行资源平衡'],
            correctAnswer: 'D',
            score: 1.5,
            category: '项目管理',
            difficulty: '中等'
        },
        {
            id: 22,
            type: 'single',
            text: '针对复杂IT项目，下列选项中( )是不正确的。',
            options: ['复杂IT项目一般是在需求不十分清晰的情况下开始的，所以需要对项目进行阶段性分解', '通常由专业的咨询公司对需求进行详细的定义', '使用甘特图制定项目的进度计划', '项目需求定义和需求实现通常都是一方完成的'],
            correctAnswer: 'D',
            score: 1.5,
            category: '项目管理',
            difficulty: '中等'
        },
        {
            id: 23,
            type: 'single',
            text: '项目经理发现项目干系人对新项目的期望不高，生产部副主管希望改进制造水平，而财务负责人则期望增加利润。( )能够对期望的项目目标做出最终决定。',
            options: ['项目经理', '项目群经理', '项目发起人', '项目客户'],
            correctAnswer: 'C',
            score: 1.5,
            category: '项目管理',
            difficulty: '中等'
        },
        {
            id: 24,
            type: 'single',
            text: '网络与信息化领导小组成立时间是( )。',
            options: ['2012年', '2014年', '2016年', '2018年'],
            correctAnswer: 'B',
            score: 1.5,
            category: '信创政策',
            difficulty: '困难'
        },
        {
            id: 25,
            type: 'single',
            text: '您正在确定项目中各个风险的相对优先级。以下哪个( )任务最不可能影响优先顺序。',
            options: ['查看假设日志', '审查风险登记册', '研究利益相关者登记册', '创建风险报告'],
            correctAnswer: 'D',
            score: 1.5,
            category: '项目管理',
            difficulty: '中等'
        },
        {
            id: 26,
            type: 'single',
            text: '数字签名首先需要生成消息摘要，然后发送方用自己的私钥对报文摘要进行加密，接收方用发送方的公钥验证真伪。生成消息摘要的目的是防止篡改，对摘要进行加密的目的是（ ）。',
            options: ['防止窃听', '防止抵赖', '防止篡改', '防止重放'],
            correctAnswer: 'B',
            score: 1.5,
            category: '信息安全',
            difficulty: '中等'
        },
        {
            id: 27,
            type: 'single',
            text: '以下关于梯度下降算法的正确步骤是什么（ ）。\n1) 计算预测值和真实值之间的误差\n2) 迭代跟新，直到找到最佳权重\n3) 把输入传入网络，得到输出值\n4) 初始化随机权重和偏差\n5) 对每一个产生误差的神经元，改变相应的（权重）值以减小误差',
            options: ['1, 2, 3, 4, 5', '5, 4, 3, 2, 1', '3, 2, 1, 5, 4', '4, 3, 1, 5, 2'],
            correctAnswer: 'D',
            score: 1.5,
            category: '人工智能',
            difficulty: '困难'
        },
        {
            id: 28,
            type: 'single',
            text: '若操作系统文件管理程序正在将修改后的（ ）文件写回磁盘时系统发生崩溃，对系统的影响相对较大。',
            options: ['用户数据', '用户程序', '系统目录', '空闲块管理'],
            correctAnswer: 'C',
            score: 1.5,
            category: '操作系统',
            difficulty: '中等'
        },
        {
            id: 29,
            type: 'single',
            text: '以下哪项不是机器学习技术（ ）。',
            options: ['强化学习', '逻辑推理', '弱监督学习', '多示例学习'],
            correctAnswer: 'B',
            score: 1.5,
            category: '人工智能',
            difficulty: '中等'
        },
        {
            id: 30,
            type: 'single',
            text: '下列不属于无线网络安全技术或协议的是（ ）。',
            options: ['WEP', 'WPA', 'SCSI', '802.11i'],
            correctAnswer: 'C',
            score: 1.5,
            category: '信息安全',
            difficulty: '中等'
        }
    ];

    // 多选题 31-45
    const multipleChoiceQuestions = [
        {
            id: 31,
            type: 'multi',
            text: '基于信创平台的云计算全栈架构中，下列哪些组件是典型的？',
            options: ['国产CPU', '国产操作系统', '国产数据库', '进口网络设备'],
            correctAnswer: ['A', 'B', 'C'],
            score: 2,
            category: '信创云计算',
            difficulty: '中等'
        },
        {
            id: 32,
            type: 'multi',
            text: '物联网技术概念的核心特征包括下列哪些？',
            options: ['仅限于家用设备', '以互联网为基础', '自动识别和信息传感', '物物相连'],
            correctAnswer: ['B', 'C', 'D'],
            score: 2,
            category: '物联网',
            difficulty: '简单'
        },
        {
            id: 33,
            type: 'multi',
            text: '物联网的关键技术中，下列哪些是重要的？',
            options: ['传感器技术', 'RFID技术', '无线通信技术', '机械传动技术'],
            correctAnswer: ['A', 'B', 'C'],
            score: 2,
            category: '物联网',
            difficulty: '中等'
        },
        {
            id: 34,
            type: 'multi',
            text: '在信创物联网操作系统中，下列哪些是常见的国产操作系统？',
            options: ['华为LiteOS', '阿里云AliOS Things', '谷歌Android Things', '微软Windows IoT'],
            correctAnswer: ['A', 'B'],
            score: 2,
            category: '信创物联网',
            difficulty: '中等'
        },
        {
            id: 35,
            type: 'multi',
            text: '人工智能的基本概念涵盖下列哪些方面？',
            options: ['模拟人类智能', '机器学习', '自主决策', '仅限于机器人技术'],
            correctAnswer: ['A', 'B', 'C'],
            score: 2,
            category: '人工智能',
            difficulty: '简单'
        },
        {
            id: 36,
            type: 'multi',
            text: '在人工智能发展情况及研究成果中，下列哪些是中国信创领域的代表性成果？',
            options: ['OpenAI GPT', '阿里巴巴城市大脑', '谷歌TensorFlow', '百度深度学习平台PaddlePaddle'],
            correctAnswer: ['B', 'D'],
            score: 2,
            category: '信创人工智能',
            difficulty: '中等'
        },
        {
            id: 37,
            type: 'multi',
            text: '人工智能的关键技术包括下列哪些？',
            options: ['机器学习', '自然语言处理', '计算机视觉', '区块链技术'],
            correctAnswer: ['A', 'B', 'C'],
            score: 2,
            category: '人工智能',
            difficulty: '中等'
        },
        {
            id: 38,
            type: 'multi',
            text: '下列哪些是信创主流厂商的智能设备产品及其应用场景？',
            options: ['华为Atlas AI服务器用于数据中心', '苹果Siri用于智能手机', '科大讯飞智能语音助手用于教育', '特斯拉自动驾驶用于汽车'],
            correctAnswer: ['A', 'C'],
            score: 2,
            category: '信创智能设备',
            difficulty: '中等'
        },
        {
            id: 39,
            type: 'multi',
            text: '大数据的基本特征通常包括下列哪些？',
            options: ['Visualization（可视化）', 'Velocity（高速）', 'Variety（多样）', 'Volume（大量）'],
            correctAnswer: ['B', 'C', 'D'],
            score: 2,
            category: '大数据',
            difficulty: '简单'
        },
        {
            id: 40,
            type: 'multi',
            text: '大数据处理的关键技术包括下列哪些？',
            options: ['分布式存储', 'MapReduce编程模型', '实时流处理', '关系数据库'],
            correctAnswer: ['A', 'B', 'C'],
            score: 2,
            category: '大数据',
            difficulty: '中等'
        },
        {
            id: 41,
            type: 'multi',
            text: '麒麟软件的旗下品牌包括（ ）。',
            options: ['中标麒麟', '银河麒麟', '星空麒麟', '中国长城'],
            correctAnswer: ['A', 'B'],
            score: 2,
            category: '信创操作系统',
            difficulty: '中等'
        },
        {
            id: 42,
            type: 'multi',
            text: '政府采购可以采用以下（ ）种方式。',
            options: ['公开招标', '邀请招标', '竞争性谈判', '单一来源采购'],
            correctAnswer: ['A', 'B', 'C', 'D'],
            score: 2,
            category: '政府采购',
            difficulty: '简单'
        },
        {
            id: 43,
            type: 'multi',
            text: '制定信创产品安全性测试标准的目的是（ ）。',
            options: ['以测促用', '以测促改', '以测促防'],
            correctAnswer: ['A', 'B', 'C'],
            score: 2,
            category: '信创安全',
            difficulty: '简单'
        },
        {
            id: 44,
            type: 'multi',
            text: '软件集成测试将已通过单元测试的模块集成在一起，主要测试模块之间的协作性。从组装策略而言，可以分为（ ）。',
            options: ['批量式组装', '一次性组装', '增量式组装', '混合式组装'],
            correctAnswer: ['B', 'C'],
            score: 2,
            category: '软件测试',
            difficulty: '中等'
        },
        {
            id: 45,
            type: 'multi',
            text: '架构描述语言(Architecture Description Language，ADL）是一种为明确说明软件系统的概念架构和对这些概念架构建模提供功能的语言。ADL主要组成部分包括（ ）。',
            options: ['组件', '组件接口', '连接件', '架构配置'],
            correctAnswer: ['A', 'B', 'C', 'D'],
            score: 2,
            category: '软件架构',
            difficulty: '困难'
        }
    ];

    // 判断题 46-60
    const judgmentQuestions = [
        {
            id: 46,
            type: 'judge',
            text: '标准化工作的原则包括"统一性"，即不同标准之间必须完全一致。',
            correctAnswer: false,
            score: 1,
            category: '标准化',
            difficulty: '中等'
        },
        {
            id: 47,
            type: 'judge',
            text: '我国法律体系中，行政法规的法律效力高于地方性法规。',
            correctAnswer: true,
            score: 1,
            category: '法律法规',
            difficulty: '简单'
        },
        {
            id: 48,
            type: 'judge',
            text: '信创产业中"去IOE"指替代IBM服务器、Oracle数据库和EMC存储设备，该浪潮始于2010年。',
            correctAnswer: true,
            score: 1,
            category: '信创产业',
            difficulty: '中等'
        },
        {
            id: 49,
            type: 'judge',
            text: '信创建设标准规范中的"基础标准"包括术语定义、符号规范等通用性标准。',
            correctAnswer: true,
            score: 1,
            category: '信创标准',
            difficulty: '简单'
        },
        {
            id: 50,
            type: 'judge',
            text: '诉讼时效中断后，重新计算的时效期间与原时效期间相同。',
            correctAnswer: true,
            score: 1,
            category: '法律法规',
            difficulty: '中等'
        },
        {
            id: 51,
            type: 'judge',
            text: '信创产业链生态建设仅需关注硬件兼容性，软件适配可忽略。',
            correctAnswer: false,
            score: 1,
            category: '信创生态',
            difficulty: '简单'
        },
        {
            id: 52,
            type: 'judge',
            text: '《信息安全技术 网络安全等级保护基本要求》（GB/T 22239）属于强制性国家标准。',
            correctAnswer: false,
            score: 1,
            category: '信息安全标准',
            difficulty: '中等'
        },
        {
            id: 53,
            type: 'judge',
            text: '信创产业推广的"8大行业"包括教育、医疗、电信等领域，但能源行业不包含在内。',
            correctAnswer: false,
            score: 1,
            category: '信创产业',
            difficulty: '中等'
        },
        {
            id: 54,
            type: 'judge',
            text: '标准化的主要形式包括简化、统一化、系列化、通用化和组合化。',
            correctAnswer: true,
            score: 1,
            category: '标准化',
            difficulty: '简单'
        },
        {
            id: 55,
            type: 'judge',
            text: '法律体系中的"部门规章"由国务院各部委制定，其法律效力高于地方政府规章。',
            correctAnswer: true,
            score: 1,
            category: '法律法规',
            difficulty: '中等'
        },
        {
            id: 56,
            type: 'judge',
            text: '制定信创产品安全性测试标准的目的是"以测促防"。',
            correctAnswer: true,
            score: 1,
            category: '信创安全',
            difficulty: '简单'
        },
        {
            id: 57,
            type: 'judge',
            text: '服务型领导授权团队的方式包括"独裁决策"。',
            correctAnswer: false,
            score: 1,
            category: '项目管理',
            difficulty: '简单'
        },
        {
            id: 58,
            type: 'judge',
            text: '网页恶意代码通常利用拒绝服务攻击来实现植入并进行攻击（ ）。',
            correctAnswer: false,
            score: 1,
            category: '信息安全',
            difficulty: '中等'
        },
        {
            id: 59,
            type: 'judge',
            text: '"每个阶段产生的结果作为下一个阶段的输入"是典型的数据流架构风格的特点（ ）。',
            correctAnswer: true,
            score: 1,
            category: '软件架构',
            difficulty: '中等'
        },
        {
            id: 60,
            type: 'judge',
            text: '信创政务产品安全漏洞专业库("CNXCVD")的建设和运营单位国家工业信息安全发展研究中心（ ）。',
            correctAnswer: true,
            score: 1,
            category: '信创安全',
            difficulty: '困难'
        }
    ];

    // 填空题 61-70
    const fillBlankQuestions = [
        {
            id: 61,
            type: 'fill',
            text: '物联网的英文缩写是（）。',
            correctAnswer: 'IoT',
            score: 1,
            category: '物联网',
            difficulty: '简单'
        },
        {
            id: 62,
            type: 'fill',
            text: '物联网关键技术包括传感器网络和（）通信。',
            correctAnswer: '无线',
            score: 1,
            category: '物联网',
            difficulty: '简单'
        },
        {
            id: 63,
            type: 'fill',
            text: '信创物联网操作系统如华为（）OS用于智能家居。',
            correctAnswer: 'Lite',
            score: 1,
            category: '信创物联网',
            difficulty: '中等'
        },
        {
            id: 64,
            type: 'fill',
            text: '人工智能的核心是模拟人类（）。',
            correctAnswer: '智能',
            score: 1,
            category: '人工智能',
            difficulty: '简单'
        },
        {
            id: 65,
            type: 'fill',
            text: '人工智能关键技术中，机器学习依赖（）网络。',
            correctAnswer: '神经',
            score: 1,
            category: '人工智能',
            difficulty: '中等'
        },
        {
            id: 66,
            type: 'fill',
            text: '信创AI芯片昇腾系列主要优化（）计算场景性能。',
            correctAnswer: '推理',
            score: 1,
            category: '信创人工智能',
            difficulty: '中等'
        },
        {
            id: 67,
            type: 'fill',
            text: '大数据的4V特征包括Volume、Velocity、Variety和（）。',
            correctAnswer: 'Veracity',
            score: 1,
            category: '大数据',
            difficulty: '中等'
        },
        {
            id: 68,
            type: 'fill',
            text: '大数据处理框架Hadoop的核心组件包括HDFS和（）。',
            correctAnswer: 'MapReduce',
            score: 1,
            category: '大数据',
            difficulty: '中等'
        },
        {
            id: 69,
            type: 'fill',
            text: '基于信创平台的大数据适配需优化ARM架构的（）兼容性。',
            correctAnswer: '硬件',
            score: 1,
            category: '信创大数据',
            difficulty: '中等'
        },
        {
            id: 70,
            type: 'fill',
            text: '移动互联网的基础是（）通信技术。',
            correctAnswer: '无线',
            score: 1,
            category: '移动互联网',
            difficulty: '简单'
        }
    ];

    // 合并所有题目
    return [
        ...singleChoiceQuestions,
        ...multipleChoiceQuestions,
        ...judgmentQuestions,
        ...fillBlankQuestions
    ];
}

// 设置事件监听器
function setupEventListeners() {
    // 上一题按钮
    elements.prevBtn.addEventListener('click', goToPreviousQuestion);
    
    // 下一题按钮
    elements.nextBtn.addEventListener('click', goToNextQuestion);
    
    // 提交按钮
    elements.submitBtn.addEventListener('click', showResults);
    
    // 计时器控制按钮
    elements.resetTimerBtn.addEventListener('click', resetTimer);
    elements.pauseTimerBtn.addEventListener('click', toggleTimer);
    
    // 结果模态框按钮
    elements.reviewBtn.addEventListener('click', reviewWrongQuestions);
    elements.restartBtn.addEventListener('click', restartTest);
    
    // 键盘快捷键
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // 防止页面意外关闭
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // 页面可见性变化时暂停/继续计时器
    document.addEventListener('visibilitychange', handleVisibilityChange);
}

// 键盘快捷键处理
function handleKeyboardShortcuts(event) {
    // 忽略输入框中的按键
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return;
    }
    
    switch (event.key) {
        case 'ArrowLeft':
            event.preventDefault();
            goToPreviousQuestion();
            break;
            
        case 'ArrowRight':
            event.preventDefault();
            goToNextQuestion();
            break;
            
        case ' ':
        case 'Spacebar':
            event.preventDefault();
            toggleTimer();
            break;
            
        case 'Enter':
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
                showResults();
            }
            break;
            
        case 'r':
        case 'R':
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
                resetTimer();
            }
            break;
    }
}

// 防止页面意外关闭
function handleBeforeUnload(event) {
    if (state.testStarted && Object.keys(state.answers).length > 0) {
        event.preventDefault();
        event.returnValue = '您有未保存的答题记录，确定要离开吗？';
        return event.returnValue;
    }
}

// 页面可见性变化处理
function handleVisibilityChange() {
    if (document.hidden) {
        // 页面隐藏时暂停计时器
        if (state.timerRunning) {
            state.timerRunning = false;
            clearInterval(state.timerInterval);
            elements.pauseTimerBtn.innerHTML = '<i class="fas fa-play"></i> 继续';
        }
    }
}

// 显示错误信息
function showError(message) {
    elements.questionContainer.innerHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>加载失败</h3>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="location.reload()">
                <i class="fas fa-redo"></i> 刷新页面
            </button>
        </div>
    `;
}

// 渲染当前题目
function renderQuestion() {
    if (state.questions.length === 0) {
        showError('题目数据加载失败，请刷新页面重试');
        return;
    }

    const question = state.questions[state.currentQuestionIndex];
    const currentAnswer = state.answers[state.currentQuestionIndex];

    // 更新当前页码
    elements.currentPage.textContent = state.currentQuestionIndex + 1;

    let html = `
        <div class="question-header">
            <div>
                <span class="question-type">${getQuestionTypeText(question.type)}</span>
                <span class="question-difficulty ${question.difficulty}">${question.difficulty}</span>
            </div>
            <div>
                <span class="question-score">分值: ${question.score}分</span>
                <span class="question-category">${question.category}</span>
            </div>
        </div>
        <div class="question-text">${formatQuestionText(question.text)}</div>
    `;

    // 根据题目类型渲染不同的选项
    switch (question.type) {
        case 'single':
            html += renderSingleChoiceOptions(question, currentAnswer);
            break;
            
        case 'multi':
            html += renderMultipleChoiceOptions(question, currentAnswer);
            break;
            
        case 'judge':
            html += renderJudgmentOptions(question, currentAnswer);
            break;
            
        case 'fill':
            html += renderFillBlankInput(question, currentAnswer);
            break;
    }

    elements.questionContainer.innerHTML = html;
    
    // 更新导航按钮状态
    updateNavigationButtons();
    updateActiveNavigationButton();
}

// 渲染单选题选项
function renderSingleChoiceOptions(question, currentAnswer) {
    let html = '<div class="options-container">';
    
    question.options.forEach((option, index) => {
        const optionLetter = String.fromCharCode(65 + index);
        const isSelected = currentAnswer === optionLetter;
        
        html += `
            <div class="option-item ${isSelected ? 'selected' : ''}" 
                 data-value="${optionLetter}"
                 onclick="handleSingleChoiceSelection('${optionLetter}')">
                <span class="option-label">${optionLetter}.</span>
                <span class="option-text">${option}</span>
            </div>
        `;
    });
    
    html += '</div>';
    return html;
}

// 渲染多选题选项
function renderMultipleChoiceOptions(question, currentAnswer) {
    let html = '<div class="options-container multi-options">';
    
    question.options.forEach((option, index) => {
        const optionLetter = String.fromCharCode(65 + index);
        const isSelected = Array.isArray(currentAnswer) && currentAnswer.includes(optionLetter);
        
        html += `
            <div class="option-item ${isSelected ? 'selected' : ''}" 
                 data-value="${optionLetter}"
                 onclick="handleMultipleChoiceSelection('${optionLetter}')">
                <span class="option-label">${optionLetter}.</span>
                <span class="option-text">${option}</span>
            </div>
        `;
    });
    
    html += '</div>';
    return html;
}

// 渲染判断题选项
function renderJudgmentOptions(question, currentAnswer) {
    return `
        <div class="options-container judge-options">
            <div class="option-item ${currentAnswer === true ? 'selected' : ''}" 
                 onclick="handleJudgmentSelection(true)">
                <span class="option-label">正确</span>
            </div>
            <div class="option-item ${currentAnswer === false ? 'selected' : ''}" 
                 onclick="handleJudgmentSelection(false)">
                <span class="option-label">错误</span>
            </div>
        </div>
    `;
}

// 渲染填空题输入框
function renderFillBlankInput(question, currentAnswer) {
    return `
        <div class="fill-container">
            <input type="text" 
                   class="fill-input" 
                   placeholder="请输入答案"
                   value="${currentAnswer || ''}"
                   oninput="handleFillBlankInput(this.value)"
                   autocomplete="off"
                   spellcheck="false">
            <div class="input-hint">按Enter键可快速跳转到下一题</div>
        </div>
    `;
}

// 格式化题目文本
function formatQuestionText(text) {
    // 处理换行和特殊格式
    return text
        .replace(/\n/g, '<br>')
        .replace(/（\s*）/g, '（<span class="blank-space">_____</span>）')
        .replace(/\(\s*\)/g, '(<span class="blank-space">_____</span>)');
}

// 获取题型文本
function getQuestionTypeText(type) {
    const typeMap = {
        'single': '单选题',
        'multi': '多选题',
        'judge': '判断题',
        'fill': '填空题'
    };
    return typeMap[type] || '未知题型';
}

// 全局事件处理函数
window.handleSingleChoiceSelection = function(optionLetter) {
    state.answers[state.currentQuestionIndex] = optionLetter;
    updateQuestionState();
};

window.handleMultipleChoiceSelection = function(optionLetter) {
    const currentAnswer = state.answers[state.currentQuestionIndex] || [];
    let newAnswer;
    
    if (Array.isArray(currentAnswer)) {
        if (currentAnswer.includes(optionLetter)) {
            // 取消选择
            newAnswer = currentAnswer.filter(v => v !== optionLetter);
        } else {
            // 添加选择
            newAnswer = [...currentAnswer, optionLetter];
        }
    } else {
        newAnswer = [optionLetter];
    }
    
    state.answers[state.currentQuestionIndex] = newAnswer.sort();
    updateQuestionState();
};

window.handleJudgmentSelection = function(value) {
    state.answers[state.currentQuestionIndex] = value;
    updateQuestionState();
};

window.handleFillBlankInput = function(value) {
    state.answers[state.currentQuestionIndex] = value.trim();
    
    // 实时更新进度
    updateProgress();
    updateNavigationButton(state.currentQuestionIndex);
};

// 更新题目状态
function updateQuestionState() {
    // 重新渲染当前题目以显示选择状态
    renderQuestion();
    
    // 更新进度
    updateProgress();
    
    // 更新导航按钮
    updateNavigationButton(state.currentQuestionIndex);
    
    // 保存到本地存储（可选）
    saveToLocalStorage();
}

// 保存到本地存储
function saveToLocalStorage() {
    try {
        const saveData = {
            answers: state.answers,
            currentQuestionIndex: state.currentQuestionIndex,
            timer: state.timer,
            timestamp: Date.now()
        };
        localStorage.setItem('xincTestProgress', JSON.stringify(saveData));
    } catch (error) {
        console.warn('保存到本地存储失败:', error);
    }
}

// 从本地存储加载
function loadFromLocalStorage() {
    try {
        const savedData = localStorage.getItem('xincTestProgress');
        if (savedData) {
            const data = JSON.parse(savedData);
            
            // 检查是否过期（超过24小时）
            const isExpired = Date.now() - data.timestamp > 24 * 60 * 60 * 1000;
            
            if (!isExpired && confirm('检测到未完成的测试记录，是否继续？')) {
                state.answers = data.answers || {};
                state.currentQuestionIndex = data.currentQuestionIndex || 0;
                state.timer = data.timer || 60 * 60;
                return true;
            } else {
                // 清除过期数据
                localStorage.removeItem('xincTestProgress');
            }
        }
    } catch (error) {
        console.warn('从本地存储加载失败:', error);
        localStorage.removeItem('xincTestProgress');
    }
    return false;
}

// 导航到上一题
function goToPreviousQuestion() {
    if (state.currentQuestionIndex > 0) {
        state.currentQuestionIndex--;
        renderQuestion();
    }
}

// 导航到下一题
function goToNextQuestion() {
    if (state.currentQuestionIndex < state.questions.length - 1) {
        state.currentQuestionIndex++;
        renderQuestion();
    }
}

// 更新导航按钮状态
function updateNavigationButtons() {
    elements.prevBtn.disabled = state.currentQuestionIndex === 0;
    elements.nextBtn.disabled = state.currentQuestionIndex === state.questions.length - 1;
}

// 创建导航按钮
function createNavigationButtons() {
    // 清空现有按钮
    [elements.singleButtons, elements.multiButtons, elements.judgeButtons, elements.fillButtons]
        .forEach(container => {
            if (container) container.innerHTML = '';
        });
    
    // 创建新的导航按钮
    state.questions.forEach((question, index) => {
        const button = document.createElement('button');
        button.className = 'nav-btn';
        button.textContent = index + 1;
        button.title = `第 ${index + 1} 题: ${question.category}`;
        button.dataset.index = index;
        
        // 添加点击事件
        button.addEventListener('click', () => {
            state.currentQuestionIndex = index;
            renderQuestion();
        });
        
        // 标记已答题
        if (state.answers[index] !== undefined) {
            button.classList.add('answered');
        }
        
        // 标记当前题
        if (index === state.currentQuestionIndex) {
            button.classList.add('active');
        }
        
        // 根据题型添加到不同的容器
        switch (question.type) {
            case 'single':
                if (elements.singleButtons) elements.singleButtons.appendChild(button);
                break;
            case 'multi':
                if (elements.multiButtons) elements.multiButtons.appendChild(button);
                break;
            case 'judge':
                if (elements.judgeButtons) elements.judgeButtons.appendChild(button);
                break;
            case 'fill':
                if (elements.fillButtons) elements.fillButtons.appendChild(button);
                break;
        }
    });
}

// 更新单个导航按钮
function updateNavigationButton(index) {
    const allNavButtons = document.querySelectorAll('.nav-btn');
    const button = Array.from(allNavButtons).find(btn => 
        parseInt(btn.textContent) - 1 === index
    );
    
    if (button) {
        if (state.answers[index] !== undefined) {
            button.classList.add('answered');
        } else {
            button.classList.remove('answered');
        }
    }
}

// 更新活动导航按钮
function updateActiveNavigationButton() {
    const allNavButtons = document.querySelectorAll('.nav-btn');
    allNavButtons.forEach((button, index) => {
        if (index === state.currentQuestionIndex) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });
}

// 更新进度条
function updateProgress() {
    // 统计各题型题目数量
    const singleQuestions = state.questions.filter(q => q.type === 'single');
    const multiQuestions = state.questions.filter(q => q.type === 'multi');
    const judgeQuestions = state.questions.filter(q => q.type === 'judge');
    const fillQuestions = state.questions.filter(q => q.type === 'fill');
    
    // 统计各题型已答题数量
    const answeredSingle = singleQuestions.filter(q => {
        const index = state.questions.findIndex(item => item.id === q.id);
        return state.answers[index] !== undefined;
    }).length;
    
    const answeredMulti = multiQuestions.filter(q => {
        const index = state.questions.findIndex(item => item.id === q.id);
        return state.answers[index] !== undefined;
    }).length;
    
    const answeredJudge = judgeQuestions.filter(q => {
        const index = state.questions.findIndex(item => item.id === q.id);
        return state.answers[index] !== undefined;
    }).length;
    
    const answeredFill = fillQuestions.filter(q => {
        const index = state.questions.findIndex(item => item.id === q.id);
        return state.answers[index] !== undefined;
    }).length;
    
    const totalAnswered = answeredSingle + answeredMulti + answeredJudge + answeredFill;
    
    // 更新计数显示
    document.getElementById('single-count').textContent = `${answeredSingle}/${singleQuestions.length}`;
    document.getElementById('multi-count').textContent = `${answeredMulti}/${multiQuestions.length}`;
    document.getElementById('judge-count').textContent = `${answeredJudge}/${judgeQuestions.length}`;
    document.getElementById('fill-count').textContent = `${answeredFill}/${fillQuestions.length}`;
    document.getElementById('total-count').textContent = `${totalAnswered}/${state.questions.length}`;
    
    // 更新进度条宽度
    const singleProgress = singleQuestions.length > 0 ? (answeredSingle / singleQuestions.length) * 100 : 0;
    const multiProgress = multiQuestions.length > 0 ? (answeredMulti / multiQuestions.length) * 100 : 0;
    const judgeProgress = judgeQuestions.length > 0 ? (answeredJudge / judgeQuestions.length) * 100 : 0;
    const fillProgress = fillQuestions.length > 0 ? (answeredFill / fillQuestions.length) * 100 : 0;
    const totalProgress = (totalAnswered / state.questions.length) * 100;
    
    document.getElementById('single-progress').style.width = `${singleProgress}%`;
    document.getElementById('multi-progress').style.width = `${multiProgress}%`;
    document.getElementById('judge-progress').style.width = `${judgeProgress}%`;
    document.getElementById('fill-progress').style.width = `${fillProgress}%`;
    document.getElementById('total-progress').style.width = `${totalProgress}%`;
    
    // 更新导航按钮
    updateNavigationButton(state.currentQuestionIndex);
}

// 检查答案是否正确
function isAnswerCorrect(question, answer) {
    if (answer === undefined || answer === null || answer === '') {
        return false;
    }
    
    switch (question.type) {
        case 'single':
            return answer === question.correctAnswer;
            
        case 'multi':
            if (!Array.isArray(answer) || answer.length !== question.correctAnswer.length) {
                return false;
            }
            // 排序后比较
            const sortedAnswer = [...answer].sort();
            const sortedCorrect = [...question.correctAnswer].sort();
            return JSON.stringify(sortedAnswer) === JSON.stringify(sortedCorrect);
            
        case 'judge':
            return answer === question.correctAnswer;
            
        case 'fill':
            // 填空题答案比较（不区分大小写和空格）
            const normalizedAnswer = answer.toString().trim().toLowerCase().replace(/\s+/g, ' ');
            const normalizedCorrect = question.correctAnswer.toString().trim().toLowerCase().replace(/\s+/g, ' ');
            return normalizedAnswer === normalizedCorrect;
            
        default:
            return false;
    }
}

// 计算分数
function calculateScore() {
    let totalScore = 0;
    let singleScore = 0;
    let multiScore = 0;
    let judgeScore = 0;
    let fillScore = 0;
    
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    
    state.questions.forEach((question, index) => {
        const answer = state.answers[index];
        const isCorrect = isAnswerCorrect(question, answer);
        
        if (answer === undefined || answer === null || answer === '' || 
            (Array.isArray(answer) && answer.length === 0)) {
            unansweredCount++;
        } else if (isCorrect) {
            correctCount++;
            totalScore += question.score;
            
            switch (question.type) {
                case 'single':
                    singleScore += question.score;
                    break;
                case 'multi':
                    multiScore += question.score;
                    break;
                case 'judge':
                    judgeScore += question.score;
                    break;
                case 'fill':
                    fillScore += question.score;
                    break;
            }
        } else {
            wrongCount++;
        }
    });
    
    return {
        totalScore: parseFloat(totalScore.toFixed(1)),
        singleScore: parseFloat(singleScore.toFixed(1)),
        multiScore: parseFloat(multiScore.toFixed(1)),
        judgeScore: parseFloat(judgeScore.toFixed(1)),
        fillScore: parseFloat(fillScore.toFixed(1)),
        correctCount,
        wrongCount,
        unansweredCount
    };
}

// 显示结果
function showResults() {
    // 检查是否有未答题
    const unansweredCount = state.questions.length - Object.keys(state.answers).length;
    
    if (unansweredCount > 0) {
        if (!confirm(`您还有 ${unansweredCount} 道题目未作答，确定要提交吗？`)) {
            return;
        }
    } else {
        if (!confirm('确定要提交答案吗？提交后将显示分数。')) {
            return;
        }
    }
    
    // 计算分数
    const scores = calculateScore();
    
    // 更新结果显示
    elements.finalScore.textContent = scores.totalScore;
    elements.singleScore.textContent = `${scores.singleScore}/45`;
    elements.multiScore.textContent = `${scores.multiScore}/30`;
    elements.judgeScore.textContent = `${scores.judgeScore}/15`;
    elements.fillScore.textContent = `${scores.fillScore}/10`;
    elements.totalScore.textContent = `${scores.totalScore}/100`;
    
    // 更新通过状态
    const isPass = scores.totalScore >= 60;
    elements.scoreStatus.className = `score-status ${isPass ? 'pass' : 'fail'}`;
    elements.scoreStatus.innerHTML = `
        <i class="fas ${isPass ? 'fa-check-circle' : 'fa-times-circle'}"></i>
        <span>${isPass ? '通过' : '未通过'}</span>
    `;
    
    // 显示模态框
    elements.resultModal.classList.add('active');
    
    // 停止计时器
    stopTimer();
    
    // 清除本地存储
    localStorage.removeItem('xincTestProgress');
    
    // 滚动到顶部
    window.scrollTo(0, 0);
}

// 查看错题
function reviewWrongQuestions() {
    // 查找错误题目
    const wrongQuestions = state.questions.filter((question, index) => {
        const answer = state.answers[index];
        return answer !== undefined && !isAnswerCorrect(question, answer);
    });
    
    if (wrongQuestions.length === 0) {
        alert('恭喜！您没有错题。');
        return;
    }
    
    // 跳转到第一个错误题目
    const firstWrongQuestion = wrongQuestions[0];
    const firstWrongIndex = state.questions.findIndex(q => q.id === firstWrongQuestion.id);
    
    // 关闭模态框
    elements.resultModal.classList.remove('active');
    
    // 跳转到错误题目
    state.currentQuestionIndex = firstWrongIndex;
    renderQuestion();
    
    // 显示提示
    setTimeout(() => {
        alert(`您有 ${wrongQuestions.length} 道错题，可以重新作答。`);
    }, 300);
}

// 重新开始测试
function restartTest() {
    if (confirm('确定要重新开始测试吗？所有答题记录将被清除。')) {
        // 重置状态
        state.currentQuestionIndex = 0;
        state.answers = {};
        state.timer = 60 * 60;
        state.timerRunning = true;
        state.testStarted = false;
        
        // 关闭模态框
        elements.resultModal.classList.remove('active');
        
        // 重置计时器显示
        updateTimerDisplay();
        
        // 重新开始计时
        startTimer();
        
        // 重新渲染题目
        renderQuestion();
        
        // 更新进度
        updateProgress();
        
        // 重新创建导航按钮
        createNavigationButtons();
        
        // 滚动到顶部
        window.scrollTo(0, 0);
        
        // 清除本地存储
        localStorage.removeItem('xincTestProgress');
    }
}

// 计时器功能
function startTimer() {
    if (state.timerInterval) {
        clearInterval(state.timerInterval);
    }
    
    state.timerInterval = setInterval(() => {
        if (state.timerRunning && state.timer > 0) {
            state.timer--;
            updateTimerDisplay();
            
            // 最后5分钟警告
            if (state.timer === 5 * 60) {
                showTimerWarning('还剩5分钟！');
            } else if (state.timer === 60) {
                showTimerWarning('还剩1分钟！');
            }
        } else if (state.timer === 0) {
            clearInterval(state.timerInterval);
            alert('时间到！系统将自动提交答案。');
            showResults();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(state.timer / 60);
    const seconds = state.timer % 60;
    elements.timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // 最后5分钟显示红色
    if (state.timer <= 5 * 60) {
        elements.timer.style.color = '#dc3545';
        elements.timer.style.textShadow = '0 0 10px rgba(220, 53, 69, 0.5)';
    } else {
        elements.timer.style.color = '';
        elements.timer.style.textShadow = '';
    }
}

function showTimerWarning(message) {
    // 创建警告元素
    const warning = document.createElement('div');
    warning.className = 'timer-warning';
    warning.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <span>${message}</span>
    `;
    warning.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ffc107, #ff9800);
        color: #856404;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(255, 193, 7, 0.3);
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(warning);
    
    // 3秒后自动移除
    setTimeout(() => {
        warning.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (warning.parentNode) {
                warning.parentNode.removeChild(warning);
            }
        }, 300);
    }, 3000);
}

function resetTimer() {
    if (confirm('确定要重置计时器吗？当前计时将丢失。')) {
        state.timer = 60 * 60;
        state.timerRunning = true;
        updateTimerDisplay();
        elements.pauseTimerBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
        startTimer();
    }
}

function toggleTimer() {
    state.timerRunning = !state.timerRunning;
    
    if (state.timerRunning) {
        elements.pauseTimerBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
        startTimer();
    } else {
        elements.pauseTimerBtn.innerHTML = '<i class="fas fa-play"></i> 继续';
        clearInterval(state.timerInterval);
    }
}

function stopTimer() {
    state.timerRunning = false;
    clearInterval(state.timerInterval);
    elements.pauseTimerBtn.innerHTML = '<i class="fas fa-play"></i> 继续';
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    // 添加CSS动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .blank-space {
            display: inline-block;
            min-width: 60px;
            border-bottom: 2px dashed #666;
            margin: 0 5px;
            padding: 0 5px;
            color: #3498db;
            font-weight: bold;
        }
        
        .error-message {
            text-align: center;
            padding: 50px 20px;
            color: #dc3545;
        }
        
        .error-message i {
            font-size: 4rem;
            margin-bottom: 20px;
            opacity: 0.7;
        }
        
        .error-message h3 {
            margin-bottom: 15px;
            font-size: 1.8rem;
        }
        
        .error-message p {
            margin-bottom: 25px;
            font-size: 1.1rem;
            color: #666;
            max-width: 500px;
            margin-left: auto;
            margin-right: auto;
        }
        
        .input-hint {
            font-size: 0.9rem;
            color: #6c757d;
            margin-top: 10px;
            font-style: italic;
        }
    `;
    document.head.appendChild(style);
    
    // 尝试从本地存储加载进度
    const hasSavedProgress = loadFromLocalStorage();
    
    // 初始化应用
    init();
    
    // 如果有保存的进度，提示用户
    if (hasSavedProgress) {
        setTimeout(() => {
            alert('已恢复上次的测试进度，您可以继续作答。');
        }, 500);
    }
});