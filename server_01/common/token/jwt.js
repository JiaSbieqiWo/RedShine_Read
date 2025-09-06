// token: 用户的临时身份 （令牌）
// 1. 登陆时，客户端发送用户名密码
// 2. 服务端验证用户名密码是否正确，校验通过就会生成一个有时效的token串，发送给客户端
// 3. 客户端储存token,一般都会存储在localStorage或者cookie里面
// 4. 客户端每次请求时都带有token，可以将其放在请求头里，每次请求都携带token
// 5. 服务端验证token，所有需要校验身份的接口都会被校验token，若token解析后的数据包含用户身份信息，则身份验证通过，返回数据

const jwt = require('jsonwebtoken');
const cert = process.env.JWT_SECRET || 'test'; // 使用环境变量

class Jwt {
    constructor(data, minute) {
        this.data = data;
        this.minute = minute || 60 * 60 * 2; // 默认 2 小时（可选）
    }

    // 生成 token
    getToken() {
        return jwt.sign(
            { data: this.data }, // payload 存储用户 ID
            cert,
            {
                algorithm: 'HS256',
                issuer: 'one'
                // 移除 expiresIn 字段，默认没有过期时间
            }
        );
    }

    // 验证 token
    verifyToken() {
        const token = this.data;
        try {
            const decoded = jwt.verify(token, cert, {
                issuer: 'one',
                algorithms: ['HS256'],
                ignoreExpiration: true // 忽略过期时间
            });
            return { 
                code: 200,
                data: decoded.data, // 直接返回用户 ID
            };
        } catch (error) {
            return {
                code: -1,
                msg: `Token 验证失败: ${error.message}`,
            };
        }
    }
}

module.exports = Jwt;