## 项目介绍
### 描述
这是宏光阅读小说网站的后台

### 环境
- node.js 20.17.0
- npm 10.8.2
- mysql 8.0.12
- 服务器地址:
>> http://127.0.0.1:4000
>> http://localhost:4000

### 接口说明
>>>

登录模块（读者）

用于读者端登录、注册、验证

登录模块（作者）

用于作者端登录、注册、验证

管理员后台登录模块

用于管理员登录

阅读模块

写作模块

管理模块

负责后台数据之间的交互，如若用户需要增删查改等则需要验证自己的信息，如若验证未通过则无法进行操作

### 登录模块（读者）

### 登录模块（作者）

### 管理员后台登录模块

### 阅读模块

### 写作模块

### 管理模块
#### 轮播图
1. 轮播图列表
- 地址：/api/carousel/carousel_list
- 方式：GET
- 参数： 无
- 响应数据格式: json格式
- 示例： http://localhost:4000/api/carousel/carousel_list

2. 新增轮播图
- 地址：/api/carousel/carousel_add
- 方式：POST
- 参数： token,imgUrl,id
- 响应数据格式: json格式
- 示例： http://localhost:4000/api/carousel/carousel_add

3. 删除轮播图
- 地址：/api/carousel/carousel_del
- 方式：POST
- 参数： token,imgUrl,id
- 响应数据格式: json格式
- 示例： http://localhost:4000/api/carousel/carousel_del

4. 修改轮播图（通过id修改）
- 地址：/api/carousel/carousel_modify
- 方式：POST
- 参数： token,imgUrl,id
- 响应数据格式: json格式
- 示例： http://localhost:4000/api/carousel/carousel_modify

5. 修改轮播图(全部)
- 地址：/api/carousel/modify_Carousel_2
- 方式：POST
- 参数： token,oldurl,oldid,newurl,newid
- 实例： http://127.0.0.1:4000/api/carousel/modify_Carousel_2





## 项目介绍
### 描述
这是在线考试项目的后台

### 环境
+ nodejs 20.17.0
+ npm    10.8.0
+ mysql  5.7.26
+ 服务器地址: 
- >> http://127.0.0.1:4000
- >> http://localhost:4000

### 接口说明
### 考试模块
#### 考试分类名称  
1. *** 添加考试分类名称 *** 
- 地址：/api/exam/category_add
- 请求：POST (不可以在浏览器地址栏测试)
- 参数：text , icon
- 示例：http://127.0.0.1:4000/api/exam/category_add
- 响应数据格式: json格式


2.  ***获取考试分类列表 ***
- 地址：/api/exam/category_list
- 请求：GET (可以在浏览器地址栏测试)
- 参数：无
- 示例：http://127.0.0.1:4000/api/exam/category_list
- 响应数据格式: json格式


3.  ***删除考试分类名称 ***
- 地址：/api/exam/category_remove
- 请求：GET (可以在浏览器地址栏测试)
- 参数：id
- 示例：http://127.0.0.1:4000/api/exam/category_remove
- 响应数据格式: json格式


4.  ***修改考试分类名称 ***
- 地址：/api/exam/category_modify
- 请求：POST (不可以在浏览器地址栏测试)
- 参数：id text 
- 示例：http://127.0.0.1:4000/api/exam/category_modify
- 响应数据格式: json格式


#### 试卷列表
1. 新增试卷
- 地址：/api/exam/exam_add
- 请求：POST (不可以在浏览器地址栏测试)
- 参数：id, text , name , total, passline,time
- 示例：http://127.0.0.1:4000/api/exam/exam_add
- 响应数据格式: json格式

2. 获取试卷列表
- 地址：/api/exam/exam_list_all
- 请求：GET (可以在浏览器地址栏测试)
- 参数：无
- 示例：http://127.0.0.1:4000/api/exam/exam_list_all
- 响应数据格式: json格式


#### 题目列表
1. 新增试卷题目
- 地址：/api/exam/topic_add
- 请求：POST (不可以在浏览器地址栏测试)
- 参数：eid, name, question, answer, score, option
- 示例：http://127.0.0.1:4000/api/exam/topic_add
- 响应数据格式: json格式

2. 获取试卷对应的题目列表
- 地址：/api/exam/topic_list
- 请求：GET (可以在浏览器地址栏测试)
- 参数：eid
- 示例：http://127.0.0.1:4000/api/exam/topic_list
- 响应数据格式: json格式


#### 邮件验证码
1. 发送邮件
- 地址：/api/email/send
- 方式：GET
- 参数： email
- 响应式数据格式: json格式
- 示例地址： http://localhost:4000/api/email/send?email=3212214220@qq.com

2. 校验邮件 (辨别是否为真实用户)
- 地址：/api/email/verify
- 方式：GET
- 参数： email
- 响应式数据格式: json格式
- 示例地址： http://localhost:4000/api/email/verify?email=3212214220@qq.com&vcode=088431


#### 用户模块
1. 注册接口
- 地址： /api/user/register
- 方式： POST
- 参数： nickName, account, password, email
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/register


2. 登录接口
- 地址： /api/user/login
- 方式： POST
- 参数： account, password
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/login

3. 找回密码或设置用户密码接口
- 地址： /api/user/pwd
- 方式： POST
- 参数： account, password
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/pwd


4. 用户管理（删除）
- 删除账号接口
- 地址： /api/user/remove
- 方式： POST
- 参数： token ,id
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/remove

5. 设置用户头像接口
- 地址： /api/user/img
- 方式： POST
- 参数： token, imgUrl
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/img


6. 编辑用户信息接口
- 地址： /api/user/edit
- 方式： POST
- 参数： token, age,sex,address,phone
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/edit


6. 获取用户信息接口
- 地址： /api/user/info
- 方式： POST
- 参数： token
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/info

7. 获取用户列表接口
- 地址： /api/user/list
- 方式： GET
- 参数： page, pageSize
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/list


8. 登录接口(管理员)
- 地址： /api/user/signin
- 方式： POST
- 参数： account, password,role
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/signin


9. 获取验证码
- 地址: /api/verify/captcha
- 方式：GET
- 参数： 无
- 响应数据：svg格式
- 示例：http://localhost:4000/api/verify/captcha


10. 获取用户列表接口
- 地址： /api/user/search
- 方式： GET
- 参数： keyword
- 响应数据格式： json格式
- 示例： http://localhost:4000/api/user/search

#### 图片处理
1. 上传图片
- 地址：/api/photo/upload
- 方式：POST
- 参数： photo
- 响应数据格式: json格式
- 示例： http://localhost:4000/api/photo/upload

2. 删除图片
- 地址：/api/photo/delete
- 方式：POST
- 参数：picUrl
- 响应数据格式: json格式
- 示例： http://localhost:4000/api/photo/delete




#### 界面互动
1. 收藏
2. 评论

#### 数据可视化
1. 饼状图
2. 柱状图
3. 折线图
