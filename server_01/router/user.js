// 导入路由
const router = require('express').Router();
// 导入用户类
const User = require('../model/userModel');
// 导入jwt模块 （jsonwebtoken）
const Jwt = require('../common/token/jwt');
// 导入加密模块
const aes = require('../common/aes/index');
// 导入db模块
const db = require('../common/db');
// 导入sqlUtils模块
const sqlUtils = require('../common/mysql/sqlUtils');
// 创建用户类的实例
const userModel = new User();

// 默认头像 URL
const DEFAULT_AVATAR_URL = 'https://tse3-mm.cn.bing.net/th/id/OIP-C.HeYW-JgPg3FEVKaekkpoUAAAAA?rs=1&pid=ImgDetMain';



// 登录接口(管理员)
// 地址： /api/user/signin
// 方式： POST
// 参数： account, password,role
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/signin
router.post('/signin', async (req, res) => {
    try {
        const { account, password } = req.body;
        console.log('请求参数:', { account, password });

        if (!account || !password) {
            return res.status(400).json({
                code: -1,
                msg: '缺少账号或密码'
            });
        }

        const data = await userModel.signin(account, password);

        if (data.code == 200) {
            const { account, nickName, token } = data;
            res.status(200).json({
                code: 200,
                msg: '登录成功',
                nickName,
                token
            });
        } else {
            res.status(data.code === 403 ? 403 : 401).json(data);
        }
    } catch (err) {
        console.error('全局错误:', err); // 输出详细错误信息
        res.status(500).json({
            code: 500,
            msg: '服务器内部错误',
            error: err.message
        });
    }
});

// 添加用户接口（管理员）
// 地址： /api/user/add1
// 方式： POST
// 参数： nickName, account, password, imgUrl, age, sex, email, phone, role, token
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/add1
router.post('/add1', async (req, res) => {
    try {
        const { nickName, account, password, imgUrl, age, sex, email, phone, role, token } = req.body;
        // 检查所有必需的参数是否存在
        if (!nickName || !account || !password || !age || !sex || !email || !phone || !role) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数,请检查是否填写完所有数据！'
            });
        }

        // 检查 token 是否存在
        if (!token) {
            return res.status(400).json({
                code: -1,
                msg: '缺少token,请重新登录或联系管理员！'
            });
        }
        // 验证管理员身份
        const jwtInstance = new Jwt(token);
        const add2 = jwtInstance.verifyToken();

        if (add2.code !== 200) {
            return res.status(add2.code).json({
                code: add2.code,
                msg: add2.msg
            });
        }

        // 验证角色是否合法
        const VALID_ROLES = ['读者', '作者', '管理员'];
        if (!VALID_ROLES.includes(role)) {
            return res.status(400).json({
                code: -1,
                msg: `非法角色: ${role},请在读者、作者、管理员之间进行选择`
            });
        }

        // // 验证每个参数是否含有 SQL 注入攻击
        // const validateInput = (input) => {
        //     const regex = /^(?!.*(SELECT|DELETE|UPDATE|INSERT|DROP|ALTER|CREATE|<|>|http|https|\[|\]))[\u4e00-\u9fa5a-zA-Z0-9_@.+-]+$/;
        //     return regex.test(input);
        // };

        // if (
        //     !validateInput(nickName) ||
        //     !validateInput(account) ||
        //     !validateInput(password) ||
        //     !validateInput(imgUrl) ||
        //     !validateInput(age) ||
        //     !validateInput(sex) ||
        //     !validateInput(email) ||
        //     !validateInput(phone) ||
        //     !validateInput(role)
        // ) {
        //     return res.status(400).json({
        //         code: -1,
        //         msg: '参数包含非法字符，请检查输入'
        //     });
        // }

        // 检查账号是否已存在
        const existingUser = await db.query(`SELECT account FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`);
        if (existingUser.length > 0) {
            return res.status(400).json({
                code: 1,
                msg: `该账号已存在, ${account}`
            });
        }

        // 对明文密码进行加密
        const pwd = aes.aesEncrypt(password);

        // 插入新用户
        const insertResult = await db.query(
            `INSERT INTO userList (nickName, account, password, imgUrl, age, sex, email, phone, role, createAt) 
VALUES (${sqlUtils.escapeSqlInput(nickName)}, ${sqlUtils.escapeSqlInput(account)}, ${sqlUtils.escapeSqlInput(pwd)}, ${sqlUtils.escapeSqlInput(imgUrl)}, ${sqlUtils.escapeSqlInput(age)}, ${sqlUtils.escapeSqlInput(sex)}, ${sqlUtils.escapeSqlInput(email)}, ${sqlUtils.escapeSqlInput(phone)}, ${sqlUtils.escapeSqlInput(role)}, NOW())`
        );

        // 使用 affectedRows 判断操作是否成功
        if (insertResult.affectedRows === 0) {
            return res.status(500).json({
                code: -1,
                msg: "添加用户失败"
            });
        }

        // 返回成功响应
        return res.status(200).json({
            code: 200,
            msg: "添加用户成功"
        });
    }
    catch (err) {
        console.error('全局错误:', err); // 输出详细错误信息
        res.status(500).json({
            code: 500,
            msg: '服务器内部错误',
            error: err.message
        });
    }
});

// 管理员修改用户
// 使用账号搜索用户，只能改变昵称、密码、头像、年龄、性别、邮箱、手机号、角色,传递过来除账号，均为修改后的数据
// 地址： /api/user/update1
// 方式： POST
// 参数： nickName, account, password, imgUrl, age, sex, email, phone, role, token
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/update1
router.post('/update1', async (req, res) => {
    try {
        const { nickName, account, password, imgUrl, age, sex, email, phone, role, token } = req.body;

        // 检查所有必需的参数是否存在
        if (!nickName || !account || !password || !age || !sex || !email || !phone || !role) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数,请检查是否填写完所有数据！'
            });
        }

        // 检查 token 是否存在
        if (!token) {
            return res.status(400).json({
                code: -1,
                msg: '缺少token,请重新登录或联系管理员！'
            });
        }

        // 验证管理员身份
        const jwtInstance = new Jwt(token);
        const add2 = jwtInstance.verifyToken();

        if (add2.code !== 200) {
            return res.status(add2.code).json({
                code: add2.code,
                msg: add2.msg
            });
        }

        // 验证角色是否合法
        const VALID_ROLES = ['读者', '作者', '管理员'];
        if (!VALID_ROLES.includes(role)) {
            return res.status(400).json({
                code: -1,
                msg: `非法角色: ${role},请在读者、作者、管理员之间进行选择`
            });
        }

        // 先通过传递的account搜索到该用户
        const existingUser = await db.query(`SELECT account FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`);
        // 将更改后的数据替换到该用户的数据中

        if (existingUser.length > 0) {
            // 对明文密码进行加密
            const pwd = aes.aesEncrypt(password);
            // 更新用户数据
            const updateResult = await db.query(
                `UPDATE userList SET nickName = ${sqlUtils.escapeSqlInput(nickName)}, password = ${sqlUtils.escapeSqlInput(pwd)}, imgUrl = ${sqlUtils.escapeSqlInput(imgUrl)}, age = ${sqlUtils.escapeSqlInput(age)}, sex = ${sqlUtils.escapeSqlInput(sex)}, email = ${sqlUtils.escapeSqlInput(email)}, phone = ${sqlUtils.escapeSqlInput(phone)}, role = ${sqlUtils.escapeSqlInput(role)} WHERE account = ${sqlUtils.escapeSqlInput(account)}`
            );

            if (updateResult.affectedRows === 0) {
                return res.status(500).json({
                    code: -1,
                    msg: "更新用户信息失败，可能数据未发生变化"
                });
            }

            // 更新成功
            return res.status(200).json({
                code: 200,
                msg: "更新用户信息成功"
            });
        } else {
            return res.status(404).json({
                code: -1,
                msg: `该账号不存在, ${account}`
            });
        }
    } catch (err) {
        console.error('更新用户信息时发生错误:', err);
        res.status(500).json({
            code: 500,
            msg: '服务器内部错误',
            error: err.message
        });
    }
});

// 管理员删除账号接口（通过账号)
// 地址： /api/user/remove
// 方式： POST
// 参数： token,account
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/remove
router.post('/remove', async (req, res) => {
    try {
        const { token, account } = req.body;

        // 检查所有必需的参数是否存在
        if (!token || !account) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数,请检查是否填写完所有数据！'
            });
        }

        // 验证管理员身份
        const jwtInstance = new Jwt(token);
        const verifyResult = jwtInstance.verifyToken();

        if (verifyResult.code !== 200) {
            return res.status(verifyResult.code).json({
                code: verifyResult.code,
                msg: verifyResult.msg
            });
        }

        // 检查账号是否存在
        const existingUser = await db.query(`SELECT account FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`);
        if (existingUser.length === 0) {
            return res.status(404).json({
                code: -1,
                msg: `该账号不存在, ${account}`
            });
        }

        // 执行删除操作
        const deleteResult = await db.query(
            `DELETE FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`
        );

        if (deleteResult.affectedRows === 0) {
            return res.status(500).json({
                code: -1,
                msg: "删除用户失败，可能数据未发生变化"
            });
        }

        // 删除成功
        return res.status(200).json({
            code: 200,
            msg: `删除账号成功, ${account}`
        });
    } catch (err) {
        console.error('删除用户时发生错误:', err);
        res.status(500).json({
            code: 500,
            msg: '服务器内部错误',
            error: err.message
        });
    }
});

// 读者注册接口
// 地址： /api/user/register1
// 方式： POST
// 参数： nickName, account, password, email, sex, phone
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/register1
router.post('/register1', async (req, res) => {
    // 接收前端提交的表单信息
    // 解构赋值
    let { nickName, account, password, email, sex, phone } = req.body;
    
    // 盘点是否有值
    if (nickName == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少nickName'
        });
    }
    if (account == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少account'
        });
    }
    if (password == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少password'
        });
    }
    if (email == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少email'
        });
    }
    if (sex == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少sex'
        });
    }
    if (phone == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少phone'
        });
    }
    else if (nickName && account && password && email && sex && phone) {
        // 有值
        await userModel.register1(nickName, account, password, email, sex, phone)
            .then(
                data => {
                    // 把注册的结果响应给前端
                    res.send(data);
                },
                err => {
                    // 发生了错误
                    res.send(err);
                }
            );
    }
});

// 作者注册接口
// 地址： /api/user/register2
// 方式： POST
// 参数： nickName, account, password, email, sex, phone
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/register2
router.post('/register2', async (req, res) => {
    // 接收前端提交的表单信息
    // 解构赋值
    let { nickName, account, password, email, sex, phone } = req.body;

    // 盘点是否有值
    if (nickName == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少nickName'
        });
    }
    if (account == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少account'
        });
    }
    if (password == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少password'
        });
    }
    if (email == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少email'
        });
    }
    if (sex == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少sex'
        });
    }
    if (phone == undefined) {
        return res.send({
            code: 404,
            msg: '参数错误,缺少phone'
        });
    }
    else if (nickName && account && password && email && sex && phone) {
        // 有值
        await userModel.register2(nickName, account, password, email, sex, phone)
            .then(
                data => {
                    // 把注册的结果响应给前端
                    res.send(data);
                },
                err => {
                    // 发生了错误
                    res.send(err);
                }
            );
    }
});

// 读者登录接口
// 地址： /api/user/login1
// 方式： POST
// 参数： account, password
// 响应数据格式： json格式
// 实例： http://localhost:4000/api/user/login1
router.post('/login1', async (req, res) => {
    const { account, password } = req.body;
    // 输出
    console.log('请求参数：', req.body);
    // 检查所有必需的参数是否存在
    if (!account) {
        return res.status(400).json({
            code: -1,
            msg: '缺少账号'
        });
    }
    if (!password) {
        return res.status(400).json({
            code: -1,
            msg: '缺少密码'
        });
    }

    try {
        // 调用用户类登录方法
        const data = await userModel.login1(account, password);

        // 检查登录结果
        if (data.code === 200) {
            // 登录成功才有token
            res.status(200).json({
                code: 200,
                msg: data.msg,
                token: data.token,
                account: data.account,
                nickName: data.nickName,
                id: data.id,
                role: data.role
            });
        } else {
            // 登录失败
            res.status(401).json({
                code: data.code,
                msg: data.msg
            });
        }
    } catch (err) {
        // 发生了错误
        console.error('登录失败:', err);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: err.message
        });
    }
});

// 作者登录接口
// 地址： /api/user/login2
// 方式： POST
// 参数： account, password
// 响应数据格式： json格式
// 实例： http://localhost:4000/api/user/login2 
router.post('/login2', async (req, res) => {
    const { account, password } = req.body;

    // 检查所有必需的参数是否存在
    if (!account) {
        return res.status(400).json({
            code: -1,
            msg: '缺少账号'
        });
    }
    if (!password) {
        return res.status(400).json({
            code: -1,
            msg: '缺少密码'
        });
    }

    try {
        // 调用用户类登录方法
        const data = await userModel.login2(account, password);

        // 检查登录结果
        if (data.code === 200) {
            // 登录成功才有token
            res.status(200).json({
                code: 200,
                msg: data.msg,
                token: data.token,
                account: data.account,
                nickName: data.nickName,
                id: data.id,
                role: data.role
            });
        } else {
            // 登录失败
            res.status(401).json({
                code: data.code,
                msg: data.msg
            });
        }
    } catch (err) {
        // 发生了错误
        console.error('登录失败:', err);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: err.message
        });
    }
});


// 设置用户头像接口
// 地址： /api/user/img
// 方式： POST
// 参数： token, imgUrl
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/img
router.post('/img', async (req, res) => {
    // 获取用户的身份
    let token = req.body.token || req.headers.token;
    let imgUrl = req.body.imgUrl;
    if (token && imgUrl && account) {
        let result = new Jwt(token).verifyToken();
        if (result.code == 200) {
            // 获取用户account
            let account = result.info.data;
            // 设置用户头像
            await userModel.img(account, imgUrl)
                .then(
                    content => {
                        // 把设置用户头像的结果响应给前端
                        res.send(content)
                    },
                    err => {
                        // 发送异常
                        res.send(err)
                    }
                )
        }
        else {
            res.send({
                code: -1,
                msg: "缺少token"
            })
        }

    }
    else {
        res.send({
            code: -1,
            msg: "缺少参数"
        })
    }
})

// 设置用户密码（找回密码,需要用户输入邮箱）
// 地址： /api/user/pwd
// 方式： POST
// 参数： account, email, password
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/pwd
router.post('/pwd', async (req, res) => {
    let account = req.body.account;
    let email = req.body.email;
    let password = req.body.password;
    if (account && password) {
        // 设置用户密码
        await userModel.pwd(account, email, password)
            .then(
                content => {
                    // 把设置用户密码的结果响应给前端
                    res.send(content)
                },
                err => {
                    // 发送异常
                    res.send(err)
                }
            )
    }
    else {
        res.send({
            code: -1,
            msg: "缺少参数"
        })
    }
})

// 更改用户信息（通过account和token，更改年龄，性别，头像，手机号）
// 地址： /api/user/edit
// 方式： POST
// 参数： nickName,account, age, sex, imgUrl, phone, token
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/edit
router.post('/edit', async (req, res) => {
    // 获取用户的临时身份
    let token = req.body.token || req.headers.token;
    let { nickName,account, age, sex, imgUrl, phone } = req.body;
    console.log(nickName,account, age, sex, imgUrl, phone);
    if (!token) {
        return res.status(400).json({
            code: -1,
            msg: "缺少参数"
        });
    }
    try {
        // 验证用户身份
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();
        if (user.code !== 200) {
            return res.status(user.code).json({
                code: user.code,
                msg: user.msg
            });
        }
        // 获取用户的账号
        const userId = user.data;
        const userAccount = await db.query(`SELECT account FROM userList WHERE id = ${sqlUtils.escapeSqlInput(userId)}`);
        if (userAccount.length === 0) {
            return res.status(404).json({
                code: -1,
                msg: "用户不存在"
            });
        }
        // 确保请求的用户只能更改自己的信息
        console.log(userAccount[0].account, account);
        if (userAccount[0].account != account) {
            return res.status(403).json({
                code: 403,
                msg: "您只能更改自己的信息"
            });
        }
        // 设置用户信息
        const result = await userModel.edit(nickName,account, age, sex, imgUrl, phone);
        // 把编辑用户信息的结果响应给前端
        res.status(result.code).json(result);
    } catch (err) {
        console.error('更改用户信息时发生错误:', err);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: err.message
        });
    }
});


// 登录接口
// 地址： /api/user/login
// 方式： POST
// 参数： account, password
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/login
router.post('/login', async (req, res) => {
    let { account, password } = req.body;
    if (account == undefined || password == undefined) {
        // 缺少值
        res.send({
            code: -1,
            msg: "缺少参数，请重新提交"
        });
    } else {
        // 调用用户类登录方法
        userModel.login(account, password)
            .then(
                data => {
                    // 把登录的结果响应给前端
                    // 处理token（用户临时身份）
                    let id = data.id;
                    let token = new Jwt(id).getToken();
                    if (data.code == 200) {
                        // 登录成功才有token
                        res.send({
                            code: data.code,
                            msg: data.msg,
                            nickName: data.nickName,
                            token
                        });
                    } else {
                        // 登录失败
                        res.send(data);
                    }
                },
                err => {
                    // 发生了错误
                    res.send(err);
                }
            );
    }
});

// 获取用户详情信息（除了密码与邮箱）
// 地址： /api/user/info
// 方式： POST
// 参数： account，
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/info
router.post('/info', async (req, res) => {
    const account = req.body.account;
    console.log(req.body);
    // 获取用户的临时身份
    await userModel.info(account)
        .then(
            content => {
                // 把获取用户详情信息的结果响应给前端
                res.send(content)
            },
            err => {
                // 发送异常
                res.send(err)
            }
        )
}

);

// 获取用户列表接口
// 地址： /api/user/list
// 方式： GET
// 参数： page, pageSize
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/list
router.get('/list', async (req, res) => {
    try {
        // 从请求中提取参数
        const { page, pageSize } = req.query;

        // 参数校验
        if (!page || !pageSize) {
            return res.status(400).json({
                code: -1,
                msg: '缺少必要参数: page 或 pageSize'
            });
        }
        if (isNaN(page) || isNaN(pageSize)) {
            return res.status(400).json({
                code: -1,
                msg: '参数错误: page 和 pageSize 必须是数字'
            });
        }

        // 调用用户模型获取用户列表
        const userList = await userModel.list(page, pageSize);

        // 返回成功响应
        res.status(200).json(userList);
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('获取用户列表失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 搜索用户列表接口
// 地址： /api/user/search
// 方式： POST
// 参数： keyword, page, pageSize
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/search
router.post('/search', async (req, res) => {
    const { keyword, page, pageSize } = req.body;

    // 将 page 和 pageSize 转换为数字类型
    const pageNumber = parseInt(page, 10);
    const pageSizeNumber = parseInt(pageSize, 10);

    // 检查所有必需的参数是否存在
    if (!keyword || isNaN(pageNumber) || isNaN(pageSizeNumber)) {
        return res.status(400).json({
            code: -1,
            msg: '缺少参数,请检查是否填写完所有数据！'
        });
    }

    // 检查 page 和 pageSize 是否为正整数
    if (pageNumber <= 0 || pageSizeNumber <= 0) {
        return res.status(400).json({
            code: -1,
            msg: '参数错误: page 和 pageSize 必须是正整数'
        });
    }

    try {
        const content = await userModel.search(keyword, pageNumber, pageSizeNumber);
        // 把获取的结果响应给前端
        res.status(200).json(content);
    } catch (err) {
        console.error('搜索用户列表时发生错误:', err); // 添加详细的错误日志
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: err.message
        });
    }
});

// 通用通过id搜索用户（作者以及读者）
// 所需参数: userId
// 实例： http://localhost:4000/api/user/getUserById
router.get('/getUserById', async (req, res) => {
    try {
        const userId = req.query.userId;
        // 检查所有必需的参数是否存在
        if (!userId) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: userId'
            });
        }

        // 调用用户模型获取用户信息
        const userInfo = await userModel.getUserById(userId);

        // 返回成功响应
        res.status(userInfo.code).json(userInfo);
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('获取用户信息失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 导出用户路由
module.exports = router;