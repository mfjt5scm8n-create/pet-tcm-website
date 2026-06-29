#!/bin/bash
# 宠医有道·云境 - Vercel 一键部署脚本
# 使用方法：在项目目录下运行 bash deploy.sh

set -e

echo "=========================================="
echo "  宠医有道·云境 - Vercel 一键部署"
echo "=========================================="
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "正在安装 Node.js..."
    # macOS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        if ! command -v brew &> /dev/null; then
            echo "请先安装 Homebrew: https://brew.sh"
            exit 1
        fi
        brew install node
    # Linux
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
        sudo apt-get install -y nodejs
    # Windows (Git Bash)
    else
        echo "请手动安装 Node.js: https://nodejs.org"
        exit 1
    fi
fi

echo "Node.js 版本: $(node --version)"

# 检查/安装 Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo "正在安装 Vercel CLI..."
    npm install -g vercel
fi

echo "Vercel CLI 版本: $(vercel --version)"
echo ""

# 执行部署
echo "开始部署..."
echo "首次部署会提示你登录 Vercel（浏览器自动打开或复制链接到浏览器）"
echo ""

vercel --prod --yes

echo ""
echo "=========================================="
echo "  部署完成！"
echo "=========================================="
