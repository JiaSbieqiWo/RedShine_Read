// 创建轮播图路由
const router = require('express').Router()
const e = require('express')

// 导入jwt模块 （jsonwebtoken）
const Jwt = require('../common/token/jwt')
// 导入轮播图类
const Carousel = require('../model/carouselModel')
// 创建轮播图类实例
const carousel = new Carousel()

// 获取轮播图列表
// 地址:http://127.0.0.1:4000/api/carousel/carousel_list
// 方式:GET
// 响应数据格式:json
router.get('/carousel_list', async (req, res) => {
    // 调用轮播图类方法
    let result = await carousel.get_carousel_list()
        .then(
            data => {
                // 响应数据给前端
                res.send(data)
            },
            err => {
                res.send(err);
            }
        )
    // console.log(result);
})

// 增加轮播图列表
// 地址:http://127.0.0.1:4000/api/carousel/carousel_add
// 方式:POST
// 参数:token,imgUrl,id
// 响应数据格式:json
router.post('/carousel_add', async (req, res) => {
    console.log("增加轮播图列表",req.body);
    // 获取用户的临时身份
    let token = req.body.token || req.headers.token;
    if (token) {
        let result = new Jwt(token).verifyToken();
        if (result.code == 200) {
            // 获取用户id
            const id = req.body.Carousel_id;
            // 获取轮播图图片地址
            const imgUrl = req.body.Carousel_url;
            // 调用轮播图类方法
            console.log("调用前:",imgUrl, id);
            
            let result = await carousel.add_carousel(imgUrl, id)
                .then(
                    content => {
                        res.send(content)
                    }
                )
                .catch(err => {
                    res.send(err)
                })
        }
        else {
            res.send({
                code: -1,
                msg: "登录已经失效了，请重新登录"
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

// 删除轮播图列表
// 地址:http://127.0.0.1:4000/api/carousel/carousel_del
// 方式:POST
// 参数:token,imgUrl,id
// 响应数据格式:json
router.post('/carousel_del', async (req, res) => {
    // 获取用户的临时身份
    let token = req.body.token || req.headers.token;
    if (token) {
        let result = new Jwt(token).verifyToken();
        if (result.code == 200) {
            // 获取用户id
            let id = req.body.id;
            // 获取轮播图图片地址
            let imgUrl = req.body.imgUrl;
            // 调用轮播图类方法
            let result = await carousel.del_carousel(imgUrl, id)
                .then(
                    content => {
                        res.send(content)
                    }
                )
                .catch(err => {
                    res.send(err)
                })
        }
        else {
            res.send({
                code: -1,
                msg: "登录已经失效了，请重新登录"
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

// 修改轮播图列表（通过id）
// 地址:http://127.0.0.1:4000/api/carousel/carousel_modify
// 方式:POST
// 参数:token,imgUrl,id
// 响应数据格式:json
router.post('/carousel_modify', async (req, res) => {
    // 获取用户的临时身份
    let token = req.body.token || req.headers.token;
    if (token) {
        let result = new Jwt(token).verifyToken();
        if (result.code == 200) {
            // 获取用户id
            let id = req.body.id;
            // 获取轮播图图片地址
            let imgUrl = req.body.imgUrl;
            // 调用轮播图类方法
            let result = await carousel.modify_carousel(imgUrl, id)
                .then(
                    content => {
                        res.send(content)
                    }
                )
                .catch(err => {
                    res.send(err)
                })
        }
        else {
            res.send({
                code: -1,
                msg: "登录已经失效了，请重新登录"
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

// 修改轮播图列表（5个参数）
// 地址: http://127.0.0.1:4000/api/carousel/modify_Carousel_2
// 方式：POST
// 参数:token,oldurl,oldid,newurl,newid
// 响应数据格式:json
router.post('/modify_Carousel_2', async (req, res) => {
    let token = req.body.token || req.headers.token;
    let oldurl = req.body.oldurl;
    let oldid = req.body.oldid;
    let newurl = req.body.newurl;
    let newid = req.body.newid;
    // console.log(token, oldurl, oldid, newurl, newid);
    // 验证token是否过期
    if (token) {
        let result = new Jwt(token).verifyToken();
        if (result.code == 200) {
            // 调用轮播图类方法
            let result = await carousel.modify_Carousel_2(oldurl,oldid,newurl,newid)
            .then(
                content => {
                    res.send(content)
                }
            )
            .catch(err => {
                res.send(err)
            })
        }
        else {
            res.send({
                code: -1,
                msg: "登录已经失效了，请重新登录"
            })
        }
    }
    else {
        res.send({
            code: -1,
            msg: "缺少token,请重新登陆"
        })
    }
    // res.send({
    //     code: 200,
    //     msg:"参数", token,oldurl,oldid,newurl,newid
    // })
})

//把当前这个路由挂在模块系统对象上
module.exports = router