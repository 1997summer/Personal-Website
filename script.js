document.addEventListener('DOMContentLoaded', () => {
    const uploadArea = document.getElementById('profile-image-upload-area');
    const imageInput = document.getElementById('profile-image-input');
    const imageDisplay = document.getElementById('profile-image-display');
    const modal = document.getElementById('cropper-modal');
    const imageToCrop = document.getElementById('image-to-crop');
    const cropButton = document.getElementById('crop-button');
    const closeButton = document.querySelector('.close-button');
    let cropper;

    uploadArea.addEventListener('click', () => {
        imageInput.click();
    });

    imageInput.addEventListener('change', (e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            const reader = new FileReader();
            reader.onload = (event) => {
                imageToCrop.src = event.target.result;
                modal.style.display = 'block';
                cropper = new Cropper(imageToCrop, {
                    aspectRatio: 1,
                    viewMode: 1,
                    background: false,
                    autoCropArea: 1,
                    responsive: true,
                    movable: true,
                    zoomable: true,
                });
            };
            reader.readAsDataURL(files[0]);
        }
    });

    closeButton.addEventListener('click', () => {
        modal.style.display = 'none';
        if (cropper) {
            cropper.destroy();
        }
    });

    cropButton.addEventListener('click', () => {
        if (cropper) {
            const canvas = cropper.getCroppedCanvas({
                width: 300,
                height: 300,
                imageSmoothingQuality: 'high',
            });
            imageDisplay.src = canvas.toDataURL();
            modal.style.display = 'none';
            cropper.destroy();
        }
    });

    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
            if (cropper) {
                cropper.destroy();
            }
        }
    });

    const uploadForm = document.getElementById('upload-form');
    const workGrid = document.querySelector('.work-grid');

    uploadForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('project-title').value;
        const imageFile = document.getElementById('project-image').files[0];
        const videoFile = document.getElementById('project-video').files[0];
        const description = document.getElementById('project-description').value;

        if (title && imageFile) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const newItem = document.createElement('a');
                newItem.href = '#'; // Or a new project page
                newItem.classList.add('work-item');

                const img = document.createElement('img');
                img.src = event.target.result;
                img.alt = title;

                const h3 = document.createElement('h3');
                h3.textContent = title;

                newItem.appendChild(img);
                newItem.appendChild(h3);

                workGrid.appendChild(newItem);

                // Optionally, handle video and description
                console.log('Video file:', videoFile ? videoFile.name : 'none');
                console.log('Description:', description);

                uploadForm.reset();
            };
            reader.readAsDataURL(imageFile);
        }
    });

    let isEditMode = false;
    let selectedElement = null;
    const editableElements = document.querySelectorAll('[data-editable]');
    const styleToolbar = document.getElementById('style-toolbar');
    const fontFamilySelect = document.getElementById('font-family');
    const fontSizeInput = document.getElementById('font-size');
    const fontColorInput = document.getElementById('font-color');

    function saveData() {
        const data = {};
        const sections = document.querySelectorAll('main > section');
        data.order = Array.from(sections).map(s => s.id);

        editableElements.forEach(el => {
            const key = el.getAttribute('data-editable');
            data[key] = {
                html: el.innerHTML,
                style: el.getAttribute('style')
            };
        });
        localStorage.setItem('portfolioData', JSON.stringify(data));
        alert('Content saved!');
    }

    function loadData() {
        const data = JSON.parse(localStorage.getItem('portfolioData'));
        if (data) {
            // Load content and styles
            editableElements.forEach(el => {
                const key = el.getAttribute('data-editable');
                if (data[key]) {
                    el.innerHTML = data[key].html;
                    if (data[key].style) {
                        el.setAttribute('style', data[key].style);
                    }
                }
            });

            // Load order
            if (data.order) {
                const main = document.querySelector('main');
                data.order.forEach(id => {
                    const section = document.getElementById(id);
                    if(section) main.appendChild(section);
                });
            }
        }
    }

    function updateToolbar() {
        if (!selectedElement) return;
        const computedStyle = window.getComputedStyle(selectedElement);
        fontFamilySelect.value = computedStyle.fontFamily.split(',')[0].replace(/"/g, "").trim();
        fontSizeInput.value = parseInt(computedStyle.fontSize);
        fontColorInput.value = rgbToHex(computedStyle.color);
    }

    function selectElement(e) {
        if (!isEditMode) return;
        if (selectedElement) {
            selectedElement.classList.remove('selected-element');
        }
        selectedElement = e.target;
        selectedElement.classList.add('selected-element');
        updateToolbar();
    }

    let sortable = null;

    function toggleEditMode() {
        isEditMode = !isEditMode;
        const editButton = document.getElementById('edit-mode-btn');
        styleToolbar.style.display = isEditMode ? 'flex' : 'none';

        if (isEditMode) {
            editButton.textContent = 'Save and Exit';
            editableElements.forEach(el => {
                el.contentEditable = 'true';
                el.addEventListener('click', selectElement);
            });
            const main = document.querySelector('main');
            sortable = new Sortable(main, {
                animation: 150,
                handle: '.section-title',
                onEnd: saveData
            });
        } else {
            editButton.textContent = 'Edit Page';
            if (selectedElement) {
                selectedElement.classList.remove('selected-element');
                selectedElement = null;
            }
            if (sortable) {
                sortable.destroy();
                sortable = null;
            }
            editableElements.forEach(el => {
                el.contentEditable = 'false';
                el.removeEventListener('click', selectElement);
            });
            saveData();
        }
    }

    function setupEventListeners() {
        const editButton = document.createElement('button');
        editButton.id = 'edit-mode-btn';
        editButton.textContent = 'Edit Page';
        editButton.style.position = 'fixed';
        editButton.style.top = '20px';
        editButton.style.right = '20px';
        editButton.style.zIndex = '1001';
        editButton.style.padding = '10px 20px';
        editButton.style.backgroundColor = '#007BFF';
        editButton.style.color = 'white';
        editButton.style.border = 'none';
        editButton.style.borderRadius = '5px';
        editButton.style.cursor = 'pointer';
        document.body.appendChild(editButton);
        editButton.addEventListener('click', toggleEditMode);
    }

    // 3D Printing Simulation
    const canvas = document.getElementById('print-canvas');
    const ctx = canvas.getContext('2d');
    const printText = document.getElementById('print-text');
    const printColor = document.getElementById('print-color');
    const printSpeed = document.getElementById('print-speed');
    const layerHeight = document.getElementById('layer-height');
    const extrusionRate = document.getElementById('extrusion-rate');
    const startPrintBtn = document.getElementById('start-print-btn');

    function draw(text, color, progress, layerHeight, extrusion) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = color;
        
        const baseFontSize = 48;
        const fontHeight = baseFontSize * layerHeight;
        const fontWeight = Math.round((extrusion / 100) * 400);
        ctx.font = `${fontWeight} ${fontHeight}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const textMetrics = ctx.measureText(text);
        const textWidth = textMetrics.width;
        const textHeight = textMetrics.actualBoundingBoxAscent + textMetrics.actualBoundingBoxDescent;
        const startX = (canvas.width - textWidth) / 2;
        const startY = (canvas.height - textHeight) / 2;

        const totalLayers = 10;
        const currentLayer = Math.floor(progress * totalLayers);
        const layerDrawHeight = textHeight / totalLayers;

        // Draw horizontal lines for each visible layer
        for (let i = 0; i < currentLayer; i++) {
            const y = startY + i * layerDrawHeight;
            ctx.fillRect(startX, y, textWidth, 1);
        }

        // Use the text as a mask
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);
        ctx.globalCompositeOperation = 'source-over';
    }

    function startPrinting() {
        const text = printText.value;
        const color = printColor.value;
        const speed = parseInt(printSpeed.value);
        const layer = parseFloat(layerHeight.value);
        const extrusion = parseInt(extrusionRate.value);

        let progress = 0;
        const totalDuration = 2000 / speed; // Base duration of 2s, adjusted by speed
        const increment = 1 / (totalDuration / 20); // 20ms interval

        if(window.printAnimation) clearInterval(window.printAnimation);

        function animate() {
            progress += increment;
            if (progress > 1) progress = 1;
            
            draw(text, color, progress, layer, extrusion);
            
            if (progress >= 1) {
                clearInterval(window.printAnimation);
            }
        }

        window.printAnimation = setInterval(animate, 20);
    }

    startPrintBtn.addEventListener('click', startPrinting);

    // Style Toolbar Event Listeners
    fontFamilySelect.addEventListener('input', (e) => {
        if (selectedElement) selectedElement.style.fontFamily = e.target.value;
    });

    fontSizeInput.addEventListener('input', (e) => {
        if (selectedElement) selectedElement.style.fontSize = e.target.value + 'px';
    });

    fontColorInput.addEventListener('input', (e) => {
        if (selectedElement) selectedElement.style.color = e.target.value;
    });

    function rgbToHex(rgb) {
        let sep = rgb.indexOf(",") > -1 ? "," : " ";
        rgb = rgb.substr(4).split(")")[0].split(sep);

        let r = (+rgb[0]).toString(16),
            g = (+rgb[1]).toString(16),
            b = (+rgb[2]).toString(16);

        if (r.length == 1) r = "0" + r;
        if (g.length == 1) g = "0" + g;
        if (b.length == 1) b = "0" + b;

        return "#" + r + g + b;
    }

    // Initial setup
    loadData();
    setupEventListeners();
});