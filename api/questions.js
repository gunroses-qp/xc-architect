// API端点：提供题目数据
const questionsData = require('./questions-data.json');

module.exports = async (req, res) => {
    // 设置CORS头部
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS, POST, PUT, DELETE');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );
    
    // 处理预检请求
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    
    // 只允许GET请求
    if (req.method !== 'GET') {
        res.status(405).json({
            success: false,
            message: '只支持GET请求'
        });
        return;
    }
    
    try {
        // 获取查询参数
        const { type, category, difficulty, limit, random } = req.query;
        
        let filteredQuestions = [...questionsData.questions];
        
        // 根据类型筛选
        if (type) {
            filteredQuestions = filteredQuestions.filter(q => q.type === type);
        }
        
        // 根据分类筛选
        if (category) {
            filteredQuestions = filteredQuestions.filter(q => q.category === category);
        }
        
        // 根据难度筛选
        if (difficulty) {
            filteredQuestions = filteredQuestions.filter(q => q.difficulty === difficulty);
        }
        
        // 随机排序（如果需要）
        if (random === 'true') {
            filteredQuestions = shuffleArray(filteredQuestions);
        }
        
        // 限制数量
        if (limit && !isNaN(parseInt(limit))) {
            filteredQuestions = filteredQuestions.slice(0, parseInt(limit));
        }
        
        // 返回数据
        res.status(200).json({
            success: true,
            data: filteredQuestions,
            total: filteredQuestions.length,
            summary: {
                totalQuestions: questionsData.summary.totalQuestions,
                totalScore: questionsData.summary.totalScore,
                singleChoice: questionsData.summary.singleChoice,
                multipleChoice: questionsData.summary.multipleChoice,
                judgment: questionsData.summary.judgment,
                fillBlank: questionsData.summary.fillBlank
            },
            timestamp: new Date().toISOString(),
            version: '1.0.0'
        });
        
    } catch (error) {
        console.error('API错误:', error);
        
        res.status(500).json({
            success: false,
            message: '服务器内部错误',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined,
            timestamp: new Date().toISOString()
        });
    }
};

// 随机打乱数组
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}