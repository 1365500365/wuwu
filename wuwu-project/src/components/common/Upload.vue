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
import { validateFileBeforeUpload } from '@/utils/upload';

export default {
    name: 'Upload',
    methods: {
        handleSuccess(res, file, fileList) {
            this.video.url1 = res.message
            this.fullscreenLoading = false
            this.$message.success('上传成功')
        },
        beforeUpload(file) {
            const result = validateFileBeforeUpload(file, {
                accept: 'video/',
                maxSizeMB: 500,
                typeError: '只能上传mp4文件',
                sizeError: '文件大小不能超过500M'
            });
            if (!result.valid) {
                this.$message.error(result.message);
                return false;
            }
            return true;
        },
    }
}
</script>
