<template>
    <div class="comment-management">
        <h3>评论管理</h3>
        <el-table :data="comments" style="width: 100%">
            <el-table-column prop="id" label="评论ID" width="100" />
            <el-table-column prop="content" label="评论内容" />
            <el-table-column prop="createAt" label="评论时间" width="180" />
            <el-table-column label="操作" width="120">
                <template #default="scope">
                    <el-button type="danger" size="small" @click="handleDelete(scope.row.id)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页组件 -->
        <el-pagination
            v-model:current-page="page"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[10, 20, 30, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="fetchComments"
            @current-change="fetchComments"
        />
    </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { getAllComments, adminDelete } from '@/api/request'
import { ElMessage } from 'element-plus'

// 评论列表
const comments = ref<any[]>([])

// 分页参数
const page = ref(1) // 当前页码
const pageSize = ref(10) // 每页显示数量
const total = ref(0) // 总评论数

// 获取所有评论
const fetchComments = async () => {
    try {
        const res = await getAllComments({ page: page.value, pageSize: pageSize.value })
        console.log("获取所有评论",res.result.data);
        
        if (res.code === 200) {
            comments.value = res.result.data 
        } else {
            ElMessage.error('获取评论失败')
        }
    } catch (error) {
        console.log("获取评论失败",error);
    }
}

// 删除评论
const handleDelete = async (commentId: number) => {
    try {
        const res = await adminDelete({ comment_id: commentId })
        console.log("删除评论",res);
        if (res.code === 200) {
            ElMessage.success('删除成功')
            fetchComments() // 删除成功后刷新评论列表
        } else {
            ElMessage.error('删除失败')
        }
    } catch (error) {
        console.log("删除失败",error);
    }
}

// 组件挂载时获取评论数据
onMounted(() => {
    fetchComments()
})
</script>

<style scoped>
.comment-management {
    padding: 1rem;
}
</style>