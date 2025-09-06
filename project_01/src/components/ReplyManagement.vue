<template>
    <div class="reply-management">
        <h3>回复评论管理</h3>
        <el-table :data="comments" style="width: 100%">
            <el-table-column prop="content" label="回复内容"></el-table-column>
            <el-table-column prop="createAt" label="时间" width="180">
                <template #default="scope">
                    {{ formatDate(scope.row.createAt) }}
                </template>
            </el-table-column>
            <el-table-column label="操作" width="180">
                <template #default="scope">
                    <el-button @click="deleteComment(scope.row.id)" type="danger" size="small">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-empty v-if="comments.length === 0" description="暂无回复评论"></el-empty>
    </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { getAllReplies, adminDeleteReply } from '@/api/request'
import { ElMessage } from 'element-plus'

// 格式化日期
const formatDate = (date: string) => {
    return new Date(date).toLocaleString()
}

// 评论列表
const comments = ref([])

// 获取所有回复评论
const fetchComments = async () => {
    const token = localStorage.getItem('TOKEN')
    if (!token) {
        ElMessage.error('请先登录')
        return
    }
    try {
        const response = await getAllReplies({ page: 1, pageSize: 10 })
        console.log("获取所有回复评论",response.result.data);
        if (response.code === 200) {
            comments.value = response.result.data
        } else {
            ElMessage.error('获取回复评论列表失败')
        }
    } catch (error) {
        console.error('获取回复评论列表失败:', error)
        ElMessage.error('获取回复评论列表失败')
    }
}

// 删除回复评论
const deleteComment = async (id: number) => {
    try {
        const response = await adminDeleteReply({ comment_id:id})
        if (response.code === 200) {
            ElMessage.success('回复评论删除成功')
            fetchComments();
        } else {
            ElMessage.error('删除回复评论失败')
        }
    } catch (error) {
        console.error('删除回复评论失败:', error)
        ElMessage.error('删除回复评论失败')
    }
}

// 组件挂载时获取评论列表
onMounted(() => {
    fetchComments()
})
</script>

<style scoped>
.reply-management {
    padding: 1rem;
}
</style>