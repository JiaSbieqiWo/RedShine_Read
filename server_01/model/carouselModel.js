// 导入db模块
const db = require('../common/db')

// 定义首页轮播类
class Carousel {
    // 增
    // 添加轮播图
    add_carousel(imgUrl, id) {
        console.log(imgUrl, id);
        return new Promise((resolve, reject) => {
            // 查询数据库，判断是否已存在该轮播图
            db.query(`select * from images_carousel where Carousel_url='${imgUrl}'`)
                .then(
                    row => {
                        // 判断该轮播图是否存在
                        if (row.length == 0) {
                            // 插入数据的sql语句
                            db.query(`insert into images_carousel(Carousel_url,Carousel_id ) values('${imgUrl}','${id}')`)
                                .then(
                                    content => {
                                        resolve({
                                            code: 200,
                                            msg: "添加轮播图",
                                            status: content.changedRows == 0 ? '正常' : '异常'
                                        })
                                    }
                                )
                                .catch(
                                    error => {
                                        reject({
                                            code: -1,
                                            msg: "新增轮播图失败",
                                            error
                                        })
                                    }
                                )
                        }
                        else {
                            resolve({
                                code: 201,
                                msg: `该轮播图“${imgUrl}”已存在`
                            })
                        }
                    }
                )
        })
    }

    // 删
    // 删除轮播图
    del_carousel(imgUrl, id) {
        return new Promise((resolve, reject) => {
            db.query(`SELECT * FROM images_carousel WHERE Carousel_url='${imgUrl}' AND Carousel_id=${id}`)
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({
                            code: 201,
                            msg: `该轮播图“${imgUrl}”不存在`
                        });
                    } else {
                        db.query(`DELETE FROM images_carousel WHERE Carousel_id=${id}`)
                            .then(() => {
                                resolve({
                                    code: 200,
                                    msg: `轮播图删除成功`
                                });
                            })
                            .catch(err => {
                                reject(err);
                            });
                    }
                })
                .catch(err => {
                    reject(err);
                });
        });
    }

    // 查
    // 获取轮播图列表（获取所有）
    get_carousel_list() {
        return new Promise((resolve, reject) => {
            db.query(`SELECT * FROM images_carousel`)
                .then(
                    row => {
                        resolve({
                            code: 200,
                            msg: "轮播图列表",
                            data: row
                        });
                    })
            error => {
                reject({
                    code: -1,
                    msg: "获取轮播图列表失败",
                    error
                })
            }
        })
    }

    // 改
    // 修改轮播图 (通过id修改)
    modify_carousel(imgUrl, id) {
        return new Promise((resolve, reject) => {
            // 根据id查询轮播图表
            db.query(`SELECT * FROM images_carousel WHERE Carousel_id=${id}`)
                .then(rows => {
                    if (rows.length == 0) {
                        resolve({
                            code: 201,
                            msg: `该轮播图“${imgUrl}”不存在，“${id}”`
                        })
                    }
                    else {
                        // 修改轮播图
                        db.query(`UPDATE images_carousel SET Carousel_url='${imgUrl}' WHERE Carousel_id=${id}`)
                            .then(() => {
                                resolve({
                                    code: 200,
                                    msg: `轮播图修改成功`
                                })
                            })
                            .catch(err => {
                                reject(err);
                            })
                    }
                })
        })
    }
    // 修改轮播图（修改id以及url）（4个参数）
    modify_Carousel_2(oldurl, oldid, newurl, newid) {
        return new Promise((resolve, reject) => {
            // 验证旧id是否存在
            db.query(`SELECT * FROM images_carousel WHERE Carousel_id=${oldid}`)
                .then(rows => {
                    if (rows.length == 0) {
                        resolve({
                            code: 201,
                            msg: `该轮播图“${imgUrl}”不存在，“${id}”`
                        })
                    }
                    else {
                        // 判断新id是否与数据表中的id重复
                        db.query(`SELECT * FROM images_carousel WHERE Carousel_id=${newid}`)
                            .then(rows => {
                                if (rows.length !== 0) {
                                    resolve({
                                        code: 202,
                                        msg: `该id“${newid}”已存在`
                                    })
                                }
                                else {
                                    // 修改轮播图
                                    db.query(`UPDATE images_carousel SET Carousel_url='${newurl}' ,Carousel_id='${newid}'  WHERE Carousel_id=${oldid} AND Carousel_url='${oldurl}'`)
                                        .then(() => {
                                            resolve({
                                                code: 200,
                                                msg: `轮播图修改成功`
                                            })
                                        })
                                        .catch(err => {
                                            reject(err);
                                        })
                                }
                            })
                    }
                })

            // reject({
            //     code: -1,
            //     msg: '该接口已弃用',oldurl, oldid, newurl, newid
            // })
        })
    }
}
// 导出轮播图类
module.exports = Carousel;