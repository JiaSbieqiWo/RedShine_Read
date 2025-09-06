// 暴露当前路由
// module.exports = router;
const router = require('express').Router();
//在node.js中生成svg验证码
const svgCaptcha = require('svg-captcha');
// 全局数组，存储所有生成的验证码文本（需注意并发问题！）
let arr = [];
// 生成验证码
router.get('/captcha', function (req, res) {
    const captcha = svgCaptcha.create({
        size: 4,
        fontSize: 80,
        background: '#ffffff',
        color: '#ffaabb',
        height: 80,
        width: 200
    });
    // 将验证码文本存入 session 和全局数组
    req.session.captcha = captcha.text.toLowerCase();
    arr.push(captcha.text.toLowerCase()); // 存入数组
    res.type('svg').send(captcha.data);
});
// 验证码测试（使用全局数组逻辑）
router.get('/test', function (req, res) {
    const userCaptcha = req.query.captcha?.toLowerCase();
    if (!userCaptcha) {
        return res.send({ code: -1, msg: "缺少验证码" });
    }
    // 在全局数组中查找匹配项
    let index;
    const filtered = arr.filter((text, i) => {
        if (text === userCaptcha) {
            index = i; // 记录索引
            return true; // 保留该元素
        }
        return false;
    });
    if (filtered.length === 1) {
        // 移除已使用的验证码
        arr.splice(index, 1);
        return res.send({ code: 200, msg: "验证通过" });
    } else {
        return res.send({ code: -1, msg: "验证码错误" });
    }
});

// 暴露当前路由
module.exports = router;


