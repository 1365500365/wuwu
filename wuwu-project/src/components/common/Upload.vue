<template>
    <div>
        <el-upload 
        class="upload-demo" 
        drag 
        action="localhost:7071/upload" 
        :before-upload="beforeUpload"
        :on-success="handleSuccess" 
        multiple>
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <div class="el-upload__tip" slot="tip">只能上传mp4文件，且不超过500M</div>
        </el-upload>
    </div>
</template>

<script>

export default {
    name: 'Upload',
    methods: {
        handleSuccess(res, file, fileList) {
            this.video.url1 = res.message
            this.fullscreenLoading = false
            this.$message.success('上传成功')
        },
        beforeUpload(file) {
            const isMp4 = file.type === 'video/mp4'
            const isLt500M = file.size / 1024 / 1024 < 500
            if (!isMp4) {
                this.$message.error('只能上传mp4文件')
            }
            if (!isLt500M) {
                this.$message.error('文件大小不能超过500M')
            }
            return isMp4 && isLt500M
        },
    }
}
</script>
