import axios from 'axios'
import api from './index'
import { dataType } from 'element-plus/es/components/table-v2/src/common.mjs'

// 网络接口请求方法:

// 接口：管理员登录
// http://localhost:4000/api/user/signin
export const signin = async (data = {}) => {
  return axios
    .post(`${api.url}/api/user/signin`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 接口：添加用户
// 方式： POST
// http://localhost:4000/api/user/add1
// 参数：token,nickName,account,password,imgUrl,age,sex,email,phone,role,token
// 响应数据格式：json格式
export const add1 = async (data = {}) => {
  return axios
    .post(`${api.url}/api/user/add1`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 接口:删除用户 
// 参数:token，account
// http://localhost:4000/api/user/remove
export const deleuser = async (data = {}) => {
  return axios
    .post(`${api.url}/api/user/remove`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 接口：修改用户（管理员）
// 方式： POST
// http://localhost:4000/api/user/update1
// 参数：token,nickName,account（除了它和token均为修改后的）,password,imgUrl,age,sex,email,phone,role,token
// 响应数据格式：json格式
export const update1 = async (data = {}) => {
  return axios
    .post(`${api.url}/api/user/update1`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 接口：验证码
// https://localhost:4000/api/verify/test
export const test = async (data = {}) => {
  return axios
    .get(`${api.url}/api/verify/test`, {
      params: data,
    })
    .then(response => response.data)
}

// 接口: 用户列表
// http://localhost:4000/api/user/list
export const userList = async (data = {}) => {
  return axios
    .get(`${api.url}/api/user/list`, { params: data })
    .then(response => response.data)
}

// 接口：上传图片
// http://localhost:4000/api/photo/upload
export const photoUpload = async (data = {}) => {
  return axios
    .post(`${api.url}/api/photo/upload`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    .then(response => response.data)
}
// 接口：删除图片
// http://localhost:4000/api/photo/delete
export const photoDelete = async (data = {}) => {
  return axios
    .post(`${api.url}/api/photo/delete`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}


// 接口：添加用户
// 方式： POST
// 参数： nickName, account, password, email
// 响应数据格式： json格式
// http://localhost:4000/api/user/register
export const register = async (data = {}) => {
  return axios
    .post(`${api.url}/api/user/register`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 接口：管理员搜索用户列表
// 地址： /api/user/search
// 方式： POST
// 参数： keyword, page, pageSize
// 响应数据格式： json格式
// 示例： http://localhost:4000/api/user/search
export const search = async (data = {}) => {
  return axios
    .post(`${api.url}/api/user/search`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}


// 接口：获取轮播图列表
// 方式：GET
// 参数： 无
// 响应数据格式: json格式
// 示例： http://localhost:4000/api/carousel/carousel_list
export const carouselList = async (data = {}) => {
  return axios
    .get(`${api.url}/api/carousel/carousel_list`, {
      params: data,
    })
    .then(response => response.data)
}

// 接口：添加轮播图
// 方式：POST
// 地址：/api/carousel/carousel_add
// 参数： token,imgUrl,id
// 响应数据格式: json格式
// 示例： http://localhost:4000/api/carousel/carousel_add
export const carouselAdd = async (data = {}) => {
  return axios
    .post(`${api.url}/api/carousel/carousel_add`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 接口：删除轮播图
// 地址：/api/carousel/carousel_del
// 方式：POST
// 参数： token,id
// 响应数据格式: json格式
// 示例： http://localhost:4000/api/carousel/carousel_del
export const carouselDel = async (data = {}) => {
  return axios
    .post(`${api.url}/api/carousel/carousel_del`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 接口：修改轮播图（通过id修改）
// 地址：/api/carousel/carousel_modify
// 方式：POST
// 参数： token,imgUrl,id
// 响应数据格式: json格式
// 示例： http://localhost:4000/api/carousel/carousel_modify
export const carouselModify = async (data = {}) => {
  return axios
    .post(`${api.url}/api/carousel/carousel_modify`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 接口：修改轮播图2
//  地址：/api/carousel/modify_Carousel_2
//  方式：POST
//  参数： token,oldurl,oldid,newurl,newid
// 响应数据格式: json格式
//  实例： http://127.0.0.1:4000/api/carousel/modify_Carousel_2
export const carouselModify2 = async (data = {}) => {
  return axios
    .post(`${api.url}/api/carousel/modify_Carousel_2`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 管理员按时间查看所有章节
// 所需参数：page,pageSize
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/chapters/admin_time
export const lookchapters_all = async (data = {}) => {
  return axios
    .get(`${api.url}/api/novels/chapters/admin_time`, {
      params: data, // 将参数通过 params 传递
    })
    .then(response => response.data);
};

// 管理员更改小说章节审核状态
// 所需参数：id,status,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/updateChapterStatus
export const change_chapters_all = async (data = {}) => {
  return axios
    .post(`${api.url}/api/novels/updateChapterStatus`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 管理员按时间查看所有小说
// 所需参数：page,pageSize,token
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/novels/admin_time
export const looknovels_all = async (data = {}) => {
  return axios
    .get(`${api.url}/api/novels/novels/admin_time`, {
      params: data, // 将参数通过 params 传递
    })
    .then(response => response.data);
}

// 管理员修改小说的审核状态
// 所需参数：id,status,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/updateNovelStatus
export const change_novels_all = async (data = {}) => {
  return axios
  .post(`${api.url}/api/novels/updateNovelStatus`, data, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  })
  .then(response => response.data)
}

// 查看系统公告
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/notice
export const getNotice = async () => {
  try {
    console.log('开始请求系统公告');
    const response = await axios.get(`${api.url}/api/novels/notice`);
    console.log('系统公告请求成功');
    return response.data;
  } catch (error) {
    console.error('系统公告请求失败:', error);
    throw error;
  }
};

// 管理员发布公告
// 参数：content,userList_id
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/addnotice
export const add_notice = async (data = {}) => {
  console.log("data",data);
  
  return axios
    .post(`${api.url}/api/novels/addnotice`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 评论

// 管理员查看所有用户的评论
// 地址： /api/comment/allComments
// 方式： POST
// 参数：  page, pageSize
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/allComments
export const getAllComments = async (data = {}) => {
  console.log("管理员查看所有用户的评论",data);
  return axios
    .post(`${api.url}/api/comment/allComments`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 管理员删除用户评论
// 地址： /api/comment/adminDelete
// 方式： POST
// 参数： comment_id
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/adminDelete
export const adminDelete = async (data = {}) => {
  return axios
    .post(`${api.url}/api/comment/adminDelete`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 管理员查看所有用户的回复评论
// 地址： /api/comment/allReplies
// 方式： POST
// 参数： page, pageSize
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/allReplies
export const getAllReplies = async (data = {}) => {
  return axios
    .post(`${api.url}/api/comment/allReplies`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}

// 管理员删除用户回复评论
// 地址： /api/comment/adminDeleteReply
// 方式： POST
// 参数： comment_id
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/adminDeleteReply
export const adminDeleteReply = async (data = {}) => {
  return axios
    .post(`${api.url}/api/comment/adminDeleteReply`, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    .then(response => response.data)
}
