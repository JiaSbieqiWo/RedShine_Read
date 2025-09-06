// 导入db模块
const db = require('../common/db')
// 导入加密模块
const aes = require('../common/aes/index')
// 导入jwt模块 （jsonwebtoken）
const Jwt = require('../common/token/jwt')
// 导入sqlUtils模块
const sqlUtils = require('../common/mysql/sqlUtils');
// 默认头像 URL
const DEFAULT_AVATAR_URL = 'https://tse3-mm.cn.bing.net/th/id/OIP-C.HeYW-JgPg3FEVKaekkpoUAAAAA?rs=1&pid=ImgDetMain';

// 合法角色列表
const VALID_ROLES = ['读者', '作者', '管理员'];

// 定义用户类
class User {

    // 管理员接口：（已测试无问题，修改、删除在user.js）
    // 登录(管理员)
    // 账号、密码
    // 参数： account, password,role
    // 响应数据格式： json格式
    // 示例： http://localhost:4000/api/user/signin
    signin(account, password) {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT account, password, id, nickName, role FROM userList WHERE account = '${account}'`
            )
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({ code: 404, msg: `该账号不存在，${account}` });
                    } else {
                        const user = rows[0];
                        // 打印从数据库查询到的用户数据（包括角色信息）
                        console.log("从数据库查询到的用户数据:", user);

                        // 验证是否为管理员
                        if (user.role != '管理员') {
                            resolve({
                                code: 403,
                                msg: `您不是管理员，无法登录。查询到的角色为：${user.role}`,
                                userData: user // 将查询到的用户数据返回给前端
                            });
                        } else {
                            // !!!正确解密密码并比较
                            // const decryptedPassword = aes.aesDecrypt(password,user.password);
                            // if (decryptedPassword == password) {

                            if (user.password == password) {
                                const token = new Jwt(account).getToken(); // 确保 account 有效
                                resolve({
                                    code: 200,
                                    msg: `${account} 登录成功`,
                                    id: user.id,
                                    nickName: user.nickName,
                                    token: token // 返回 token
                                });
                            } else {
                                resolve({ code: -1, msg: `账号或密码错误` });
                            }
                        }
                    }
                })
                .catch(err => {
                    reject({ code: 500, msg: "后台发生错误,userModel.js", err });
                });
        });
    }

    // 管理员添加用户
    // 昵称、账号、密码、头像、年龄、性别、邮箱、手机号、角色、token
    // 参数： nickName, account, password, imgUrl, age, sex, email, phone, role, token
    // 响应数据格式： json格式
    // 示例： http://localhost:4000/api/user/add1
    add1(nickName, account, password, imgUrl, age, sex, email, phone, role, token) {
        return new Promise((resolve, reject) => {
            //  验证管理员身份
            const jwtInstance = new Jwt(token);
            const ad = jwtInstance.verifyToken();
            if (ad.code !== 200) {
                reject({ code: ad.code, msg: ad.msg });
                return;
            }

            // 验证角色是否合法
            if (!VALID_ROLES.includes(role)) {
                reject({ code: -1, msg: `非法角色: ${role}` });
                return;
            }

            // 检查账号是否已存在
            db.query(`SELECT account FROM userList WHERE account = ${account}`,)
                .then(rows => {
                    if (rows.length > 0) {
                        resolve({ code: 1, msg: `该账号已存在, ${account}` });
                    } else {

                        // 对明文密码进行加密
                        let pwd = aes.aesEncrypt(password);

                        //  插入新用户
                        db.query(
                            `INSERT INTO userList (nickName, account, password, imgUrl, age, sex, email, phone, role, createAt) 
VALUES ('${nickName}', '${account}', '${pwd}', '${imgUrl}', ${age}, '${sex}', '${email}', '${phone}', '${role}', NOW())`
                        )
                            .then(content => {
                                resolve({
                                    code: 200,
                                    msg: "添加用户成功",
                                    status: content.changedRows === 0 ? '正常' : '异常'
                                });
                            })
                            .catch(err => {
                                reject({ code: -1, msg: "添加用户失败", err });
                            });
                    }
                })
                .catch(err => {
                    reject({ code: 500, msg: "后台出现异常", err });
                });
        });
    }

    // 读者注册方法
    // 参数： nickName, account, password, email, sex, phone
    // 昵称、账号、密码、邮箱、性别、手机号
    // 示例： http://localhost:4000/api/user/register1
    register1(nickName, account, password, email, sex, phone) {
        return new Promise((resolve, reject) => {
            // 检查账号是否已存在
            db.query(`SELECT account FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`)
                .then(rows => {
                    if (rows.length > 0) {
                        resolve({ code: 1, msg: `该账号已存在, ${account}` });
                    } else {
                        // 对明文密码进行加密
                        let pwd = aes.aesEncrypt(password);

                        // 插入新用户，默认角色为 '读者'
                        db.query(
                            `INSERT INTO userList (nickName, account, password, email, imgUrl, sex, phone, role, createAt) VALUES (${sqlUtils.escapeSqlInput(nickName)}, ${sqlUtils.escapeSqlInput(account)}, ${sqlUtils.escapeSqlInput(pwd)}, ${sqlUtils.escapeSqlInput(email)}, ${sqlUtils.escapeSqlInput(DEFAULT_AVATAR_URL)}, ${sqlUtils.escapeSqlInput(sex)}, ${sqlUtils.escapeSqlInput(phone)}, '读者', NOW())`
                        )
                            .then(content => {
                                resolve({
                                    code: 200,
                                    msg: "恭喜您，注册账号成功",
                                    status: content.affectedRows === 0 ? '正常' : '异常'
                                });
                            })
                            .catch(err => {
                                reject({ code: -1, msg: "注册失败", err });
                            });
                    }
                })
                .catch(err => {
                    reject({ code: 500, msg: "后台出现异常", err });
                });
        });
    }

    // 作者注册方法
    // 参数： nickName, account, password, email, sex, phone
    // 昵称、账号、密码、邮箱、性别、手机号
    // 示例： http://localhost:4000/api/user/register2
    register2(nickName, account, password, email, sex, phone) {
        return new Promise((resolve, reject) => {
            // 检查账号是否已存在
            db.query(`SELECT account FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`)
                .then(rows => {
                    if (rows.length > 0) {
                        resolve({ code: 1, msg: `该账号已存在, ${account}` });
                    } else {
                        // 对明文密码进行加密
                        let pwd = aes.aesEncrypt(password);
                        // 插入新用户，默认角色为 '作者'
                        db.query(
                            `INSERT INTO userList (nickName, account, password, email, imgUrl,age, sex, phone, role, createAt) VALUES (${sqlUtils.escapeSqlInput(nickName)}, ${sqlUtils.escapeSqlInput(account)}, ${sqlUtils.escapeSqlInput(pwd)}, ${sqlUtils.escapeSqlInput(email)}, ${sqlUtils.escapeSqlInput(DEFAULT_AVATAR_URL)}, '0',${sqlUtils.escapeSqlInput(sex)}, ${sqlUtils.escapeSqlInput(phone)}, '作者', NOW())`
                        )
                            .then(content => {
                                resolve({
                                    code: 200,
                                    msg: "恭喜您，注册账号成功",
                                    status: content.affectedRows === 0 ? '正常' : '异常'
                                });
                            })
                            .catch(err => {
                                reject({ code: -1, msg: "注册失败", err });
                            });
                    }
                })
                .catch(err => {
                    reject({ code: 500, msg: "后台出现异常", err });
                });
        });
    }


    // 读者登录方法
    // 参数： account, password
    // 实例： http://localhost:4000/api/user/login1
    login1(account, password) {
        return new Promise((resolve, reject) => {
            db.query(`SELECT account, password, sex, id, nickName, role FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`)
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({ code: 404, msg: `该账号不存在，${account}` });
                    } else {
                        const user = rows[0];
                        // 验证是否为作者
                        if (user.role !== '读者') {
                            resolve({
                                code: 403,
                                msg: `您不是作者，无法登录。查询到的角色为：${user.role}`
                            });
                        } else {
                            // 验证密码
                            const isPasswordValid = aes.aesDecrypt(user.password, password);
                            console.log(`验证结果: ${isPasswordValid}`); // 添加调试信息
                            if (isPasswordValid) {
                                resolve({
                                    code: 200,
                                    msg: `${account} 登录成功`,
                                    account: user.account,
                                    encryptedPassword: user.password, // 传递加密后的密码
                                    sex: user.sex,
                                    id: user.id,
                                    nickName: user.nickName,
                                    role: user.role,
                                    token: new Jwt(user.id).getToken() // 返回 token
                                });
                            } else {
                                resolve({ code: -1, msg: `账号或密码错误` });
                            }
                        }
                    }
                })
                .catch(err => {
                    console.error('数据库查询错误:', err); // 添加调试信息
                    reject({ code: 500, msg: "后台发生错误,userModel.js", err });
                });
        });
    }

    // 作者登录方法
    // 参数： account, password
    // 实例： http://localhost:4000/api/user/login2
    login2(account, password) {
        return new Promise((resolve, reject) => {
            db.query(`SELECT account, password, sex, id, nickName, role FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`)
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({ code: 404, msg: `该账号不存在，${account}` });
                    } else {
                        const user = rows[0];
                        // 验证是否为作者
                        if (user.role !== '作者') {
                            resolve({
                                code: 403,
                                msg: `您不是作者，无法登录。查询到的角色为：${user.role}`
                            });
                        } else {
                            // 验证密码
                            const isPasswordValid = aes.aesDecrypt(user.password, password);
                            console.log(`验证结果: ${isPasswordValid}`); // 添加调试信息
                            if (isPasswordValid) {
                                resolve({
                                    code: 200,
                                    msg: `${account} 登录成功`,
                                    account: user.account,
                                    encryptedPassword: user.password, // 传递加密后的密码
                                    sex: user.sex,
                                    id: user.id,
                                    nickName: user.nickName,
                                    role: user.role,
                                    token: new Jwt(user.id).getToken() // 返回 token
                                });
                            } else {
                                resolve({ code: -1, msg: `账号或密码错误` });
                            }
                        }
                    }
                })
                .catch(err => {
                    console.error('数据库查询错误:', err); // 添加调试信息
                    reject({ code: 500, msg: "后台发生错误,userModel.js", err });
                });
        });
    }

    // 设置用户头像
    // 参数： account, imgUrl
    // 实例： http://localhost:4000/api/user/img
    img(account, imgUrl) {
        return new Promise((resolve, reject) => {
            db.query(`SELECT account FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`)
                .then(
                    rows => {
                        if (rows.length === 0) {
                            // 不存在
                            resolve({
                                code: -1,
                                msg: "该账号不存在"
                            });
                        } else {
                            // 存在
                            db.query(`UPDATE userList SET imgUrl = ${sqlUtils.escapeSqlInput(imgUrl)} WHERE id = ${sqlUtils.escapeSqlInput(id)}`)
                                .then(
                                    content => {
                                        resolve({
                                            code: 200,
                                            msg: `设置用户头像成功`,
                                            status: content.affectedRows === 0 ? '正常' : '异常'
                                        });
                                    },
                                    error => {
                                        reject({
                                            code: -1,
                                            msg: "服务端发生错误",
                                            error
                                        });
                                    }
                                );
                        }
                    },
                    err => {
                        reject({
                            code: -1,
                            msg: "服务端发生错误",
                            err
                        });
                    }
                );
        });
    }

    // 设置用户密码（找回密码,需要用户输入邮箱）
    // 参数： account, email, password
    // 实例： http://localhost:4000/api/user/pwd
    pwd(account, email, password) {
        return new Promise((resolve, reject) => {
            // 参数验证
            if (!account || !email || !password) {
                return reject({ code: -1, msg: "账号、邮箱和密码不能为空" });
            }
            // 查询用户信息
            db.query(`SELECT account, email FROM userList WHERE account = ${sqlUtils.escapeSqlInput(account)}`)
                .then(rows => {
                    if (rows.length === 0) {
                        // 账号不存在
                        resolve({ code: -1, msg: "该账号不存在" });
                    } else {
                        const user = rows[0];
                        // 验证邮箱是否匹配
                        if (user.email !== email) {
                            resolve({ code: -1, msg: "提供的邮箱与账号不匹配" });
                        } else {
                            // 对明文密码进行加密
                            const pwd = aes.aesEncrypt(password);

                            // 更新密码
                            db.query(`UPDATE userList SET password = ${sqlUtils.escapeSqlInput(pwd)} WHERE account = ${sqlUtils.escapeSqlInput(account)}`)
                                .then(content => {
                                    resolve({
                                        code: 200,
                                        msg: "设置用户密码成功",
                                        status: content.affectedRows === 0 ? '异常' : '正常'
                                    });
                                })
                                .catch(err => {
                                    reject({ code: -1, msg: "更新密码失败", err });
                                });
                        }
                    }
                })
                .catch(err => {
                    reject({ code: -1, msg: "查询用户信息失败", err });
                });
        });
    }

    // 更改用户信息（通过account，更改年龄，性别，头像，手机号）
    // 参数： nickName, account, age, sex, imgUrl, phone
    // 实例： http://localhost:4000/api/user/edit
    edit(nickName, account, age, sex, imgUrl, phone) {
        console.log(nickName, account, age, sex, imgUrl, phone);
        return new Promise((resolve, reject) => {
            // 更新用户信息
            db.query(`UPDATE userList SET nickName=${sqlUtils.escapeSqlInput(nickName)},age=${sqlUtils.escapeSqlInput(age)}, sex = ${sqlUtils.escapeSqlInput(sex)}, imgUrl = ${sqlUtils.escapeSqlInput(imgUrl)}, phone = ${sqlUtils.escapeSqlInput(phone)} WHERE account = ${sqlUtils.escapeSqlInput(account)}`)
                .then(content => {
                    resolve({
                        code: 200,
                        msg: "设置用户信息成功",
                        status: content.affectedRows === 0 ? '异常' : '正常'
                    });
                })
                .catch(err => {
                    reject({ code: -1, msg: "更新用户信息失败", err });
                });
        });
    }

    // 获取用户详情信息（除了密码与邮箱）
    // 参数： account
    // 实例： http://localhost:4000/api/user/info
    info(account) {
        console.log('account', account);
        return new Promise((resolve, reject) => {
            db.query(`SELECT nickName, account, imgUrl, age, sex, email, phone FROM userList WHERE account = '${account}'`)
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({
                            code: -1,
                            msg: "该账号不存在"
                        });
                    } else {
                        resolve({
                            code: 200,
                            result: rows,
                            msg: "获取用户详情信息成功"
                        });
                    }
                })
                .catch(err => {
                    reject({
                        code: -1,
                        msg: "服务端发生错误",
                        err
                    });
                });
        });
    }

    // 获取用户列表
    // 参数： page_num, page_size
    // 实例： http://localhost:4000/api/user/list
    list(page_num, page_size) {
        return new Promise((resolve, reject) => {
            // 参数校验
            if (!Number.isInteger(Number(page_num)) || !Number.isInteger(Number(page_size))) {
                console.error('分页参数无效:', { page_num, page_size });
                return reject({ code: -1, msg: '分页参数无效，请检查 page_num 和 page_size' });
            }

            // 查询总记录数
            db.query('SELECT COUNT(*) AS total FROM userList')
                .then(data => {
                    const total = data[0]?.total || 0; // 总记录数

                    // 计算分页参数
                    const num = (parseInt(page_num) - 1) * parseInt(page_size); // 起始位置
                    const size = parseInt(page_size); // 每页记录数

                    // 拼接 SQL 查询（避免直接使用占位符）
                    const sql = `
                    SELECT id, nickName, account, imgUrl, age, sex, email, phone, role, createAt 
                    FROM userList 
                    LIMIT ${num}, ${size}
                `;

                    // 查询分页数据
                    return db.query(sql).then(rows => {
                        resolve({
                            code: 200,
                            msg: "获取用户列表成功",
                            total, // 返回总记录数
                            result: rows // 分页数据
                        });
                    });
                })
                .catch(err => {
                    console.error('获取用户列表失败:', err);
                    reject({ code: -1, msg: "获取用户列表失败", err });
                });
        });
    }

    // 管理员搜索用户“关键字”
    // 参数： keyword, page, pageSize
    // 实例： http://localhost:4000/api/user/search
    search(keyword, page, pageSize) {
        return new Promise((resolve, reject) => {
            // 参数校验
            if (typeof keyword !== 'string') {
                return reject({ code: -1, msg: '关键词必须是字符串' });
            }

            if (typeof page !== 'number' || typeof pageSize !== 'number') {
                return reject({ code: -1, msg: 'page 和 pageSize 必须是数字' });
            }

            if (page <= 0 || pageSize <= 0) {
                return reject({ code: -1, msg: 'page 和 pageSize 必须是正整数' });
            }

            // 计算分页参数
            const offset = (page - 1) * pageSize;


            // 构建查询语句
            console.log("开始查询");

            const query = `
            SELECT id, nickName, account, imgUrl, age, sex, email, phone, role, createAt 
            FROM userList 
            WHERE nickName LIKE '%${keyword}%' 
               OR account LIKE '%${keyword}%' 
               OR phone LIKE '%${keyword}%' 
               OR email LIKE '%${keyword}%' 
               OR age LIKE '%${keyword}%' 
               OR sex LIKE '%${keyword}%' 
               OR role LIKE '%${keyword}%'
            LIMIT ${pageSize} OFFSET ${offset}
        `;

            // 构建总记录数查询语句
            const totalQuery = `
            SELECT COUNT(*) AS total 
            FROM userList 
            WHERE nickName LIKE '%${keyword}%' 
               OR account LIKE '%${keyword}%' 
               OR phone LIKE '%${keyword}%' 
               OR email LIKE '%${keyword}%' 
               OR age LIKE '%${keyword}%' 
               OR sex LIKE '%${keyword}%' 
               OR role LIKE '%${keyword}%'
        `;

            // 查询总记录数
            db.query(totalQuery)
                .then(totalResult => {
                    const total = totalResult[0].total;
                    console.log(total, totalResult);

                    // 查询分页数据
                    return db.query(query).then(rows => {
                        resolve({
                            code: 200,
                            msg: "查询用户列表成功",
                            total: total, // 返回总记录数
                            result: rows // 分页数据
                        });
                    });
                })
                .catch(err => {
                    console.error('查询用户列表失败:', err);
                    reject({
                        code: -1,
                        msg: "查询用户列表失败",
                        err
                    });
                });
        });
    }

    // 通用通过id搜索用户（作者以及读者）
    // 所需参数: userId
    // 实例： http://localhost:4000/api/user/getUserById
    getUserById(userId) {
        return new Promise((resolve, reject) => {
            db.query(`SELECT id, nickName, account, imgUrl, age, sex, email, phone, role, createAt FROM userList WHERE id = ${sqlUtils.escapeSqlInput(userId)}`)
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({ code: -1, msg: "该用户ID不存在" });
                    } else {
                        resolve({
                            code: 200,
                            result: rows[0],
                            msg: "获取用户信息成功"
                        });
                    }
                })
                .catch(err => {
                    reject({ code: -1, msg: "服务端发生错误", err });
                });
        });
    }
}


// 把这个类实例挂载到模块系统对象上
module.exports = User