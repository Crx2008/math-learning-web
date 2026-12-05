# SCUT 微积分与线性代数学习网页

PS: 主要面向SCUT大一上同学期末备战用

两门中文自学课程，配有概念讲解、分步例题、练习和可调参数的交互图解。

| 课程 | 主要内容 |
| --- | --- |
| [微积分](https://crx.ink/calculus/) | 46 课，从函数与极限讲起，覆盖导数、积分、级数、多元微积分和向量微积分。 |
| [线性代数](https://crx.ink/linear-algebra/) | 18 课，从方程组和消元讲起，覆盖子空间、特征值、正交投影、最小二乘和奇异值分解。 |

## 本地阅读

直接打开 [微积分首页](calculus/index.html) 或 [线性代数首页](linear-algebra/index.html)。也可以在仓库根目录用 Python 3 启动本地服务。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

启动后访问 [微积分](http://127.0.0.1:8000/calculus/) 或 [线性代数](http://127.0.0.1:8000/linear-algebra/)。

公开访问链接： [微积分](https://crx.ink/calculus)    [线性代数](https://crx.ink/linear-algebra/)


网页、样式、脚本和公式所需字体都在相应的课程目录里，微积分使用的 KaTeX 也随课程分发。 [KaTeX 许可证](calculus/katex/LICENSE)
