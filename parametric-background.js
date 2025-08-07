// 参数化背景动效 - 侧边装饰
// 背景可见性现在由 script.js 通过 window.backgroundVisible 全局变量管理。



// 更新滑块颜色
function updateSliderColors(color) {
    document.querySelectorAll('input[type="range"]').forEach(slider => {
        slider.style.accentColor = color;
    });
    if (typeof saveAllEdits === 'function') {
        saveAllEdits();
    }
}

function toggleBackground() {
    window.backgroundVisible = !window.backgroundVisible;
    document.querySelectorAll('.parametric-background').forEach(canvas => {
        canvas.style.display = window.backgroundVisible ? 'block' : 'none';
    });
    // 调用主保存函数
    if (typeof saveAllEdits === 'function') {
        saveAllEdits();
    }
}

function initParametricBackground() {
    // 创建左侧canvas元素
    const canvasLeft = document.createElement('canvas');
    const ctxLeft = canvasLeft.getContext('2d');
    
    // 创建右侧canvas元素
    const canvasRight = document.createElement('canvas');
    const ctxRight = canvasRight.getContext('2d');
    
    // 设置左侧canvas样式
    canvasLeft.id = 'parametric-bg-left';
    canvasLeft.style.position = 'fixed';
    canvasLeft.style.top = '0';
    canvasLeft.style.left = '0';
    canvasLeft.style.width = '120px'; // 缩小宽度避免遮挡内容
    canvasLeft.style.height = '100%';
    canvasLeft.style.zIndex = '0'; // 背景层
    canvasLeft.style.pointerEvents = 'none'; // 确保鼠标事件可以穿透canvas
    
    // 设置右侧canvas样式
    canvasRight.id = 'parametric-bg-right';
    canvasRight.style.position = 'fixed';
    canvasRight.style.top = '0';
    canvasRight.style.right = '0';
    canvasRight.style.width = '120px'; // 缩小宽度避免遮挡内容
    canvasRight.style.height = '100%';
    canvasRight.style.zIndex = '0'; // 背景层
    canvasRight.style.pointerEvents = 'none'; // 确保鼠标事件可以穿透canvas
    
    // 将canvas添加到body
    canvasLeft.classList.add('parametric-background');
    document.body.appendChild(canvasLeft);
    canvasRight.classList.add('parametric-background');
    document.body.appendChild(canvasRight);

    // 新增粒子参数控制
    const particleSizeSlider = document.getElementById('particle-size');
    if (particleSizeSlider) {
        particleSizeSlider.addEventListener('input', e => {
            particleSize = parseInt(e.target.value);
            resizeCanvas();
            if (typeof saveAllEdits === 'function') saveAllEdits();
        });
    }

    const lineWidthSlider = document.getElementById('line-width');
    if (lineWidthSlider) {
        lineWidthSlider.addEventListener('input', e => {
            lineWidth = parseFloat(e.target.value);
            if (typeof saveAllEdits === 'function') saveAllEdits();
        });
    }
  
    // 监听背景宽度滑块
    const bgWidthSlider = document.getElementById('background-width');
    if (bgWidthSlider) {
        bgWidthSlider.addEventListener('input', function(e) {
            const width = e.target.value + 'px';
            canvasLeft.style.width = width;
            canvasRight.style.width = width;
            resizeCanvas();
            if (typeof saveAllEdits === 'function') saveAllEdits();
        });
    }

    const densitySlider = document.getElementById('particle-density');
    if (densitySlider) {
        densitySlider.addEventListener('input', function(e) {
            particleCount = parseInt(e.target.value);
            initParticlesLeft();
            initParticlesRight();
            if (typeof saveAllEdits === 'function') saveAllEdits();
        });
    }

    const particleColorPicker = document.getElementById('particle-color');
    if (particleColorPicker) {
        particleColorPicker.addEventListener('input', function(e) {
            particleColor = e.target.value;
            // 更新现有粒子的颜色
            particlesLeft.forEach(p => p.color = particleColor);
            particlesRight.forEach(p => p.color = particleColor);
            if (typeof saveAllEdits === 'function') saveAllEdits();
        });
    }

    const lineColorPicker = document.getElementById('line-color');
    if (lineColorPicker) {
        lineColorPicker.addEventListener('input', function(e) {
            lineColor = e.target.value;
            if (typeof saveAllEdits === 'function') saveAllEdits();
        });
    }
    
    // 参数化粒子系统
    let particleCount = 50; // 每侧粒子数量
    let particleSize = 3;
    let lineWidth = 1;
    let particleColor = '#888888';
    let lineColor = '#888888';
    const particlesLeft = [];
    const particlesRight = [];
    const connectionDistance = 80;
    const friction = 0.95;
    
    // 鼠标位置
    let mouseX = 0;
    let mouseY = 0;
    let mouseRadius = 100; // 鼠标影响半径
    
    // 调整canvas大小
    function resizeCanvas() {
        const currentWidth = parseInt(canvasLeft.style.width) || 120;
        
        canvasLeft.width = currentWidth * window.devicePixelRatio;
        canvasLeft.height = window.innerHeight * window.devicePixelRatio;
        
        canvasRight.width = currentWidth * window.devicePixelRatio;
        canvasRight.height = window.innerHeight * window.devicePixelRatio;
        
        // 重新初始化粒子
        initParticlesLeft();
        initParticlesRight();
    }
    
    // 初始化左侧粒子
    function initParticlesLeft() {
        // 清空现有粒子
        particlesLeft.length = 0;
        
        // 初始化左侧粒子
        for (let i = 0; i < particleCount; i++) {
            particlesLeft.push({
                x: Math.random() * canvasLeft.width,
                y: Math.random() * canvasLeft.height,
                vx: Math.random() * 1 - 0.5,
                vy: Math.random() * 1 - 0.5,
                size: Math.random() * 2 + 1,
                color: particleColor,
                originalX: Math.random() * canvasLeft.width,
                originalY: Math.random() * canvasLeft.height
            });
        }
    }
    
    // 初始化右侧粒子
    function initParticlesRight() {
        // 清空现有粒子
        particlesRight.length = 0;
        
        // 初始化右侧粒子
        for (let i = 0; i < particleCount; i++) {
            particlesRight.push({
                x: Math.random() * canvasRight.width,
                y: Math.random() * canvasRight.height,
                vx: Math.random() * 1 - 0.5,
                vy: Math.random() * 1 - 0.5,
                size: Math.random() * 2 + 1,
                color: particleColor,
                originalX: Math.random() * canvasRight.width,
                originalY: Math.random() * canvasRight.height
            });
        }
    }
    
    // 绘制粒子和连接线
    function drawParticles() {
        // 清空画布
        ctxLeft.clearRect(0, 0, canvasLeft.width, canvasLeft.height);
        ctxRight.clearRect(0, 0, canvasRight.width, canvasRight.height);
        
        // 绘制左侧粒子连接线
        for (let i = 0; i < particlesLeft.length; i++) {
            const p1 = particlesLeft[i];
            
            for (let j = i + 1; j < particlesLeft.length; j++) {
                const p2 = particlesLeft[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < connectionDistance) {
                    ctxLeft.beginPath();
                    ctxLeft.moveTo(p1.x, p1.y);
                    ctxLeft.lineTo(p2.x, p2.y);
                    ctxLeft.strokeStyle = lineColor;
                    ctxLeft.globalAlpha = 0.2 * (1 - distance / connectionDistance);
                    ctxLeft.lineWidth = lineWidth;
                    ctxLeft.stroke();
                    ctxLeft.globalAlpha = 1.0;
                }
            }
        }
        
        // 绘制右侧粒子连接线
        for (let i = 0; i < particlesRight.length; i++) {
            const p1 = particlesRight[i];
            
            for (let j = i + 1; j < particlesRight.length; j++) {
                const p2 = particlesRight[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < connectionDistance) {
                    ctxRight.beginPath();
                    ctxRight.moveTo(p1.x, p1.y);
                    ctxRight.lineTo(p2.x, p2.y);
                    ctxRight.strokeStyle = lineColor;
                    ctxRight.globalAlpha = 0.2 * (1 - distance / connectionDistance);
                    ctxRight.lineWidth = lineWidth;
                    ctxRight.stroke();
                    ctxRight.globalAlpha = 1.0;
                }
            }
        }
        
        // 绘制左侧粒子
        for (let i = 0; i < particlesLeft.length; i++) {
            const p = particlesLeft[i];
            ctxLeft.beginPath();
            ctxLeft.arc(p.x, p.y, particleSize/2, 0, Math.PI * 2);
            ctxLeft.fillStyle = p.color;
            ctxLeft.fill();
        }
        
        // 绘制右侧粒子
        for (let i = 0; i < particlesRight.length; i++) {
            const p = particlesRight[i];
            ctxRight.beginPath();
            ctxRight.arc(p.x, p.y, particleSize/2, 0, Math.PI * 2);
            ctxRight.fillStyle = p.color;
            ctxRight.fill();
        }
    }
    
    // 更新粒子位置
    function updateParticles() {
        // 更新左侧粒子
        for (let i = 0; i < particlesLeft.length; i++) {
            const p = particlesLeft[i];
            
            // 添加一些随机运动
            p.vx += (Math.random() - 0.5) * 0.1;
            p.vy += (Math.random() - 0.5) * 0.1;
            
            // 应用摩擦力
            p.vx *= friction;
            p.vy *= friction;
            
            // 向原始位置的轻微引力
            p.vx += (p.originalX - p.x) * 0.01;
            p.vy += (p.originalY - p.y) * 0.01;
            
            // 鼠标交互 - 如果鼠标在左侧区域
            if (mouseX < canvasLeft.width) {
                const dx = p.x - mouseX;
                const dy = p.y - mouseY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouseRadius) {
                    const force = (mouseRadius - distance) / mouseRadius;
                    p.vx += dx * force * 0.02;
                    p.vy += dy * force * 0.02;
                }
            }
            
            // 更新位置
            p.x += p.vx;
            p.y += p.vy;
            
            // 边界检查
            if (p.x < 0) p.x = 0;
            if (p.x > canvasLeft.width) p.x = canvasLeft.width;
            if (p.y < 0) p.y = 0;
            if (p.y > canvasLeft.height) p.y = canvasLeft.height;
        }
        
        // 更新右侧粒子
        for (let i = 0; i < particlesRight.length; i++) {
            const p = particlesRight[i];
            
            // 添加一些随机运动
            p.vx += (Math.random() - 0.5) * 0.1;
            p.vy += (Math.random() - 0.5) * 0.1;
            
            // 应用摩擦力
            p.vx *= friction;
            p.vy *= friction;
            
            // 向原始位置的轻微引力
            p.vx += (p.originalX - p.x) * 0.01;
            p.vy += (p.originalY - p.y) * 0.01;
            
            // 鼠标交互 - 如果鼠标在右侧区域
            if (mouseX > window.innerWidth - canvasRight.width) {
                const dx = p.x - (mouseX - (window.innerWidth - canvasRight.width));
                const dy = p.y - mouseY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouseRadius) {
                    const force = (mouseRadius - distance) / mouseRadius;
                    p.vx += dx * force * 0.02;
                    p.vy += dy * force * 0.02;
                }
            }
            
            // 更新位置
            p.x += p.vx;
            p.y += p.vy;
            
            // 边界检查
            if (p.x < 0) p.x = 0;
            if (p.x > canvasRight.width) p.x = canvasRight.width;
            if (p.y < 0) p.y = 0;
            if (p.y > canvasRight.height) p.y = canvasRight.height;
        }
    }
    
    // 动画循环
    function animate() {
        // 持续循环，但仅在背景可见时绘制
        if (window.backgroundVisible !== false) {
            updateParticles();
            drawParticles();
        }
        requestAnimationFrame(animate);
    }
    
    // 鼠标事件处理
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    // 窗口大小调整事件
    window.addEventListener('resize', resizeCanvas);
    
    // 初始化
    resizeCanvas();
    animate();
}

// 等待DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 初始化参数化背景
    initParametricBackground();
});