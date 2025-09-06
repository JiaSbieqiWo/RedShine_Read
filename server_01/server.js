// require()  导入/加载
// 导包
const express = require('express');
// 创建程序
const app = express();
// 导入body-parser
const bodyParser = require('body-parser');
// 导入路径模块
const path = require('path');
// 导入cors包
const cors = require('cors');
// express缓存
const session = require('express-session');
// 设置资源跨域共享
app.use(cors());



// 配置缓存有效期
app.use(session({
    secret: 'test',
    name: 'name',
    cookie: {
        maxAge: 600000
    },
    resave: false,
    saveUninitialized: true,
}));

// 解析post请求
// parse application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: false }));

// 测试
// req: 请求对象  request
// res: 响应对象  response 
// 访问地址：http://127.0.0.1:4000/
app.get('/', (req, res) => {
    // 响应数据
    res.send('http://127.0.0.1:4000 服务创建成功！');
});

// 访问地址: http://127.0.0.1:4000/list (允许跨域访问)
app.get('/list', (req, res) => {
    // 响应数据
    res.send({
        code: 200,
        msg: "测试成功",
        data: [1, 2, 3, 4, 5, 6]
    });
});

// 路由分发请求

// 用户路由模块
app.use('/api/user', require('./router/user'));
// 图片路由模块
app.use('/api/photo', require('./router/photo'));
// 验证码路由模块
app.use('/api/verify', require('./router/verify'));
// 轮播图模块
app.use('/api/carousel', require('./router/carousel'));
// 小说模块
app.use('/api/novels', require('./router/novels'));
// 评论模块
app.use('/api/comment', require('./router/comment'));
// 点赞模块
app.use('/api/likes', require('./router/likes'));
// 收藏模块
app.use('/api/favorites',require('./router/favorites'));


// 设置静态资源
// __dirname 代表是这个路径：E:\stu\GZH52429\Nodejs2024\www\exam_end
// 访问地址: http://127.0.0.1:4000/images/1.jpg
// app.use(express.static(path.resolve(__dirname,'public')))

// 访问地址: http://127.0.0.1:4000/static/images/宏光阅读_顶部图.jpg
// 文字logo.png
app.use('/static', express.static(path.resolve(__dirname, 'public')));

// 全局错误处理中间件
app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({ code: -1, msg: '服务器内部错误', error: err.message });
});

// 设置端口（web服务的端口）
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log("http服务启动了.");
    console.log(`当前环境: ${process.env.NODE_ENV || 'development'}`);
    console.log("http://127.0.0.1:" + PORT);
    console.log("http://localhost:" + PORT);
    // console.log("http://192.168.33.1:"+PORT)
});