/**
 * @file 待辦事項雲端硬碟相關function
 * @author gusty
 * @date 2024-01-24
 */

//檔案清單
var FILES = []
//LDAP節點
var DN = ''
//上傳成功後回傳該檔案的相關物件
var EFOLDEROBJ = {}
//紀錄當前功能的來源
var FUN = ''

/**
 * 開啟雲端硬碟modal
 */
function openDriverModal(fun = 'task', dn = '') {
	$('body').find('#driverModal').css('display', 'block').css('z-index', '2000').addClass('show')
	FUN = fun
	DN = dn
	//預設打開是選取我的雲端硬碟
	if (!$('#nav-drive-tab').hasClass('active')) {
		document.querySelector('#nav-drive-tab').click()
	} else {
		initList(FUN)
	}
	initUploadModal()
}

/**
 * 關閉雲端硬碟modal
 */
function closeDriverModal() {
	$('body').find('#driverModal').css('display', 'none').removeClass('show')
}

/**
 * 初始化雲端硬碟，預設進入待辦事項的附檔
 */
function initList(fun) {
	FILES = []
	//loading圖示
	$('#nav-drive').html(`
		 <div class="d-flex justify-content-center py-4">
            <div class="spinner-border text-secondary" role="status">
                <span class="visually-hidden"></span>
            </div>
        </div>
	`)
	if (fun === 'task') {
		//取得雲端硬碟fileJson，包括{fileList(檔案清單)、folderList(資料夾清單)、levelList(資料夾層級清單)}
		$.get("taskEfolderForm.do", {}, (dn) => {
			DN = dn
			$.get("taskEfolderList.do?", { efolderDn: dn }, (fileJson) => {
				buildFileList(fileJson)
			}, 'json');
		}, 'json')
	} else {
		$.get("taskEfolderList.do?", { efolderDn: DN }, (fileJson) => {
			if (fileJson.levelList.length > 0) {
				DN = fileJson.levelList[0].dn
			}
			buildFileList(fileJson)
		}, 'json');
	}
}

/**
 * 雲端硬碟開啟資料夾
 * @param dn {string} - ldap節點，都不傳預設開啟我的文件夾
 */
function myFolder(dn = '') {
	if (dn === '') {
		$.get("taskEfolderList.do?getJson=true&efolderDn=" + DN.replace('ou=task,', ''), (fileJson) => {
			buildFileList(JSON.parse(fileJson))
		});
	} else {
		$.get("taskEfolderList.do?getJson=true&efolderDn=" + dn, (fileJson) => {
			buildFileList(JSON.parse(fileJson))
		})
	}
}

/**
 * 組合麵包屑html
 * @param levelList {array} - 資料夾層級清單
 */
function buildBread(levelList) {
	let breadHtml = ''
	for (let i = 0; i < levelList.length; i++) {
		if (i === 0 && levelList.length === 1) {
			breadHtml += '<li class="breadcrumb-item m-0 active">' + levelList[i].description + '</li>'
		} else if (i === levelList.length - 1) {
			breadHtml += '<li class="breadcrumb-item m-0 active">' + levelList[i].description + '</li>'
		} else {
			breadHtml += `<li class="breadcrumb-item m-0">
			<a href="javascript:void(0);" 
			onclick="myFolder('${levelList[i].dn}')">${levelList[i].description}</a></li>`
		}
	}

	$('#breadArea').html(breadHtml)
}

/**
 * 雲端硬碟組合清單的html
 */
function buildFileList(fileJson) {
	//組合麵包屑
	buildBread(fileJson.levelList)

	let listHtml = ''
	for (let folder of fileJson.folderList) {
		let folderName = folder.description;
		listHtml += `
		<li class="list-group-item list-group-item-action py-3" style="cursor:default;" ondblclick="myFolder('${folder.dn}')">
			<div class="row g-0 align-items-center">
				<div class="col-6">
					<span class="si-24 file-catalogy-09 mx-2"></span>
					<span class="pe-2">${folderName}</span>
				</div>
				<div class="col-3">
					<span class="mx-2">${moment(new Date(folder.modifydate)).format('YYYY/MM/DD')}</span>
				</div>
				<div class="col-3">
					<span class="mx-2"></span>
				</div>
			</div>
		</li>
		`
	}

	for (let file of fileJson.fileList) {
		//若是想在value裡放入json，必須要先JSON.stringify，然後只能用''包住，""會和JSON的有衝突
		let fileName = file.description.split('.').pop().toLowerCase();
		let isPic = false;
		// 檢查檔案類型
		for (const type in FILETYPES) {
			if (FILETYPES[type].includes(fileName)) {
				if (type === 'file-catalogy-04') {
					isPic = true
					break
				}
			}
		}
		listHtml += `
		<li class="list-group-item list-group-item-action checkbox py-3" style="cursor:default;">
			<input type="checkbox" name="option1" value='${JSON.stringify(file)}' />
			<div class="row g-0 align-items-center">
				<div class="col-6 fileNameContainer" title="${file.description}">
					${isPic ? '<img class="si-24 mx-2" src="fileView.do?filePath=' + file.realPath + '&realName=' + file.svrealname + '" alt="檔案損毀" >' :
				'<span class="si-24 ' + getFileTypeIconClass(file.description) + ' mx-2"></span>'}
					<span class="pe-2">${file.description}</span>
				</div>
				<div class="col-3">
					<span class="mx-2">${moment(new Date(file.modifydate)).format('YYYY/MM/DD')}</span>
				</div>
				<div class="col-3">
					<span class="mx-2">${file.filesize} KB</span>
				</div>
			</div>
		</li>
		`
	}
	if (listHtml.trim() === '') listHtml = '<div class="col text-center text-danger">沒有檔案</div>'
	$('#nav-drive').html(listHtml)
	setCheckBox()
}

/**
 * 點擊確定插入檔案，並將檔案寫入待辦的檔案區域
 */
function insertFile(insertAry = []) {
	//取得要預覽的div
	const previewDiv = $('.insertFileArea').eq(0).attr('id')
	if (insertAry.length === 0) {
		$('body').find('input[type="checkbox"][name="option1"]:checked').each(function() {
			insertAry.push(JSON.parse($(this).val()))
		})
	}

	let insertHtml = ''
	//判斷是否已選，已選就跳過
	for (const file of insertAry) {
		//let duplicate = false;
		$('#' + previewDiv).find('input[type="hidden"]').each(function() {
			if ($(this).val().toLowerCase() === file.dn.toLowerCase()) {
				duplicate = true
				$(this).parent().remove()
				return false
			}
		})

		//OU=1706524114049,ou=task,ou=gusty,ou=svfso-personal,ou=ldapconfig,dc=direk,dc=com,dc=tw
		//ou=1706524114049,ou=task,ou=gusty,ou=svfso-personal,ou=ldapconfig,dc=direk,dc=com,dc=tw
		//if (duplicate) continue

		let fileName = file.description.split('.').pop().toLowerCase();
		let isPic = false;
		// 檢查檔案類型
		for (const type in FILETYPES) {
			if (FILETYPES[type].includes(fileName)) {
				if (type === 'file-catalogy-04') {
					isPic = true
					break
				}
			}
		}
		//String[] fileImages = request.getParameterValues("fileImages");
		//String[] realImages = request.getParameterValues("realImages");
		//String[] fileSizes = request.getParameterValues("fileSizes");
		insertHtml += `
		<div class="icon-d-file d-flex align-items-center fileNameContainer" title="${file.description}"
		onclick="efolderFileDownload('${file.description}','${file.svrealname}', '${file.realPath}', '${file.dn}')">
			<input type='hidden' name='fileDns' value='${file.dn}'/>
			<input type='hidden' name='fileImages' value='${file.description}'/>
			<input type='hidden' name='realImages' value='${file.svrealname}'/>
			<input type='hidden' name='fileSizes' value='${file.filesize}'/>
			<input type='hidden' name='realPaths' value='${file.realPath}'/>
	         <div class="flex-shrink-0">
	          	 ${isPic ? '<img class="si-32" src="fileView.do?filePath=' + file.realPath + '&realName=' + file.svrealname + '" alt="檔案損毀">' :
				'<span class="si ' + getFileTypeIconClass(file.description) + '"></span>'}
	         </div>
	         <div class="icon-d-file-t flex-grow-1">
	             <p class="m-0 fileName">${file.description}</p>
	             <small class="text-muted">${file.filesize} KB</small>
	         </div>
	         <div class="flex-shrink-0">
	             <button class="btn-close btn-close-rounded" onclick='event.stopPropagation(); 
	             removeEditFile(this,"${file.dn}")'></button>
	         </div>
	    </div>`
	}

	$('#' + previewDiv).append(insertHtml)
	closeDriverModal()
}

/**
 * 刪除選擇的檔案
 * @param {object} dom - 點擊X的DOM
 */
function removeEditFile(dom, dn) {
	$(dom).parent().parent().remove()
}

/**
 * 設定checkbox選取顯示
 */
function setCheckBox() {
	var checkboxes = document.querySelectorAll('.list-group-item.checkbox input[type="checkbox"]');

	checkboxes.forEach(function(checkbox) {
		var li = checkbox.closest('.list-group-item.checkbox');

		li.addEventListener('click', function(event) {
			event.preventDefault();
			checkbox.checked = !checkbox.checked;
			updateCheckboxStyle(checkbox);
		});

		checkbox.addEventListener('change', function() {
			updateCheckboxStyle(checkbox);
		});
	});

	function updateCheckboxStyle(checkbox) {
		var li = checkbox.closest('.list-group-item.checkbox');

		if (checkbox.checked) {
			li.classList.add('checkbox-checked');
			li.classList.remove('list-group-item-action');
		} else {
			li.classList.remove('checkbox-checked');
			li.classList.add('list-group-item-action');
		}
	}
}

//============檔案上傳的東西============================

var dropArea = document.getElementById('dropArea')
//因要求拖曳檔案必須是整個區塊，所以新增檔案列表區塊
var fullDropArea = document.getElementById('drop2')
var fileInput = document.getElementById('fileInput')

$('#nav-drive-tab').click(() => {
	$('#dropArea').hide()
	$('#uploadBtn').hide().prev().show()
	initList(FUN)
})
$('#nav-drive4-tab').click(() => {
	$('#dropArea').show()
	$('#uploadBtn').show().prev().hide()
	initUploadModal()
})

/**
 * 初始化上傳modal
 */
function initUploadModal() {
	FILES.length = 0
	EFOLDEROBJ = {}
	$('#uploadBtn').attr('disabled', false)
	$('#nav-drive4').html('')
	$('#dropArea').html(`
        <form class="file-upload__form js-dropzone p-2" role="form">
            <div class="icon-dropfile-g m-2"></div>
            <div class="mb-2">將檔案拖曳至這裡</div>
            <div class="fs-7 second-word mb-2">or</div>
            <label for="file-dropzone" class="file-input-label align-middle btn green-btn">
                <span class="file-input-label-button btn-icon btn-icon-file-w"></span>
                選取裝置中的檔案
            </label>
        </form>`).addClass('m-2 file-upload__modal text-center py-5').attr('style', '')
	myFolder(DN)
	if ($('#nav-drive4-tab').hasClass('active')) {
		$('#dropArea').show()
		$('#uploadBtn').show().prev().hide()
	} else {
		$('#dropArea').hide()
		$('#uploadBtn').hide().prev().show()
	}
}

//點擊上傳區域開啟檔案上傳功能
dropArea.addEventListener('click', () => {
	/*if ($('#nav-drive4').find('li').length === 5) {
		sweetAlertTipShow('最多選取5個檔案')
		return
	}*/
	fileInput.click()
})

//阻止瀏覽器的默認事件
dropArea.addEventListener('dragenter', (e) => {
	e.preventDefault()
	e.stopPropagation()
	//$('#dropArea').addClass('drop-file-box-hover')
	if (!$('#dropArea').is(':visible')) return
	$('#drop2').addClass('fullDrop')
})
dropArea.addEventListener('dragover', (e) => {
	e.preventDefault()
	e.stopPropagation()
	//$('#dropArea').addClass('drop-file-box-hover')
	if (!$('#dropArea').is(':visible')) return
	$('#drop2').addClass('fullDrop')
})
dropArea.addEventListener('dragleave', (e) => {
	e.preventDefault()
	e.stopPropagation()
	//$('#dropArea').removeClass('drop-file-box-hover')
	if (!$('#dropArea').is(':visible')) return
	let relatedTarget = e.relatedTarget;

	// 如果 relatedTarget 為 null，表示拖曳物件離開了整個窗口，可能是拖曳到了外部
	if (relatedTarget === null) {
		$('#drop2').removeClass('fullDrop')
	} else if ($(relatedTarget).parents('#drop2').length === 0) {
		$('#drop2').removeClass('fullDrop')
	}
})

//檔案列表區塊的拖曳效果
fullDropArea.addEventListener('dragenter', (e) => {
	e.preventDefault()
	e.stopPropagation()
	if (!$('#dropArea').is(':visible')) return
	$('#drop2').addClass('fullDrop')
})
fullDropArea.addEventListener('dragover', (e) => {
	e.preventDefault()
	e.stopPropagation()
	if (!$('#dropArea').is(':visible')) return
	$('#drop2').addClass('fullDrop')
})
fullDropArea.addEventListener('dragleave', (e) => {
	e.preventDefault()
	e.stopPropagation()
	if (!$('#dropArea').is(':visible')) return
	let relatedTarget = e.relatedTarget;

	// 如果 relatedTarget 為 null，表示拖曳物件離開了整個窗口，可能是拖曳到了外部
	if (relatedTarget === null) {
		$('#drop2').removeClass('fullDrop')
	} else if ($(relatedTarget).parents('#drop2').length === 0) {
		$('#drop2').removeClass('fullDrop')
	}
})
fullDropArea.addEventListener('drop', (e) => {
	e.preventDefault()
	e.stopPropagation()
	if (!$('#dropArea').is(':visible')) return
	$('#drop2').removeClass('fullDrop')

	const dt = e.dataTransfer;
	const items = dt.items;

	// Check if any item is a directory
	for (let i = 0; i < items.length; i++) {
		const item = items[i].webkitGetAsEntry();
		if (item && item.isDirectory) {
			sweetAlertTipShow('僅能上傳檔案', { text: '若需要上傳資料夾，請前往雲端硬碟操作' })
			return;
		}
	}

	const files = e.dataTransfer.files
	handleFileUpload(files)
})

//直接選取檔案
fileInput.addEventListener('change', (e) => {
	e.preventDefault()
	e.stopPropagation()
	const files = e.target.files
	handleFileUpload(files)
})

//拖曳放開確定上傳檔案
dropArea.addEventListener('drop', (e) => {
	e.preventDefault()
	e.stopPropagation()
	if (!$('#dropArea').is(':visible')) return
	$('#drop2').removeClass('fullDrop')

	const dt = e.dataTransfer;
	const items = dt.items;

	// Check if any item is a directory
	for (let i = 0; i < items.length; i++) {
		const item = items[i].webkitGetAsEntry();
		if (item && item.isDirectory) {
			sweetAlertTipShow('僅能上傳檔案', { text: '若需要上傳資料夾，請前往雲端硬碟操作' })
			return;
		}
	}

	const files = e.dataTransfer.files
	handleFileUpload(files)
})

/**
 * 處理上傳的文件
 * @param files {array} - 文件陣列
 */
function handleFileUpload(files) {
	/*if (files.length > 5 || $('#nav-drive4').find('li').length === 5) {
		sweetAlertTipShow('最多選取5個檔案')
		return
	}
	if ($('#nav-drive4').find('li').length + files.length > 5) {
		sweetAlertTipShow('總共要上傳的檔案請勿超過5個!')
		return
	}*/
	const uploadQuota = document.querySelector('#newDriverPersonQuota').value
	if (files.length === 0) return
	let alertTip = ''
	for (const file of files) {
		if (parseFloat((file.size / 1024).toFixed(2)) > 1024 * uploadQuota) {
			sweetAlertTipShow(file.name + '的檔案大小超過' + uploadQuota + 'MB請重新選擇!')
			return
		}
		for (const existFile of FILES) {
			if (file.name.trim() === existFile.name.trim()) {
				alertTip += file.name + '、'
			}
		}
	}
	if (alertTip.trim() !== '') {
		alertTip = alertTip.substring(0, alertTip.length - 1)
		sweetAlertTipShow(alertTip + '檔名重複!')
		return
	}

	buildListHtml(files)
}

/**
 * 組合要上傳的檔案清單html
 * @param files {array} - 文件陣列
 */
async function buildListHtml(files) {
	let listHtml = ''
	let errorCount = 0;
	for (const file of files) {
		let duplicate = false
		$('#divTaskFiles').find('.fileName').each(function() {
			if ($(this).text().trim() === file.name) {
				duplicate = true
				return false
			}
		})
		if (duplicate) {
			await sweetAlertTipShow('「' + file.name + '」檔名重複，且該檔案已被選取，若要替代請先將檔案取消選取。')
			errorCount++;
			continue
		}
		FILES.push(file)
		let isPic = false
		let previewImgSrc = ''
		for (const type in FILETYPES) {
			if (FILETYPES[type].includes(file.name.split('.').pop().toLowerCase())) {
				if (type === 'file-catalogy-04') {
					isPic = true
					// 讀取文件內容，取得圖片預覽base64
					const reader = new FileReader()
					reader.readAsDataURL(file)
					await new Promise((resolve, reject) => {
						reader.onload = function(e) {
							previewImgSrc = e.target.result
							resolve(previewImgSrc)
						}
					})
					break
				}
			}
		}

		listHtml += `
                <li class="list-group-item py-3" style="background-color: transparent;">
                    <div class="row g-0 align-items-center">
                        <div class="col-6 fileNameContainer" title="${file.name}">
                            ${isPic
				? '<img class="si-24 mx-2" src="' + previewImgSrc + '"/>'
				: '<span class="si-24 ' + getFileTypeIconClass(file.name) + ' mx-2"></span>'
			}
                            <span class="pe-2 fileName">${file.name}</span>
                        </div>
                        <div class="col-3"><span class="mx-2">${(file.size / 1024).toFixed(2)} KB</span></div>
                        <div class="col me-2 processArea">
                            <button type="button" class="btn-close" aria-label="Close" onclick="removeFile(this)"></button>
                        </div>
                    </div>
                </li>
                `
	}
	if (files.length - errorCount > 0) {
		$('#dropArea').html(`<div class="mx-3 py-3">
                        <div class="d-flex align-items-center">
                            <div class="btn green-btn me-2">
                                <span class="btn-icon btn-icon-cloud2"></span>
                                <span class="align-middle">使用雲端硬碟</span>
                            </div>
                            <div class="second-word mx-2">或</div>
                            <div class="icon-dropfile ms-2"></div>
                            <div class="second-word">將檔案拖曳進頁面</div>
                        </div>
                    </div>`)
			.removeClass('m-2 file-upload__modal text-center py-5')
			.attr('style', 'border: none !important;background-color:transparent !important;cursor:pointer;')
	}

	$('#nav-drive4').append(listHtml)
	fileInput.value = ''
}

/**
 * 已選的檔案移除
 * @param obj {object} - 點擊X的DOM
 */
function removeFile(obj) {
	$(obj).parent().parent().parent().remove()
	checkFILES()
}

/**
 * 刪除檔案後，重新確認檔案陣列
 */
function checkFILES() {
	let newFILES = []

	for (let i = 0; i < FILES.length; i++) {
		let fileName = FILES[i].name
		$('#nav-drive4').find('li').each(function() {
			if (fileName === $(this).find('.fileName').eq(0).text().trim()) {
				newFILES.push(FILES[i])
				return false
			}
		})
	}

	FILES = [...newFILES]

	if (FILES.length === 0) {
		$('#dropArea').html(`<form class="js-dropzone p-2" role="form">
							<div class="icon-dropfile-g m-2"></div>
							<div class="mb-2">將檔案拖曳至這裡</div>
							<div class="fs-7 second-word mb-2">or</div>
							<label for="file-dropzone" class="file-input-label align-middle btn green-btn"> <span
								class="file-input-label-button btn-icon btn-icon-file-w"></span> 選取裝置中的檔案
							</label>
						</form>`)
			.addClass('m-2 file-upload__modal text-center py-5')
			.attr('style', '')
	}
}

/**
 * 檔案確定button點擊
 */
$('#uploadBtn').click(function() {
	if (FILES.length === 0) {
		sweetAlertTipShow('請選擇檔案')
		return
	}
	$(this).attr('disabled', true)
	let testAry = []
	let count = 0;
	let newAry = $('#nav-drive4').find('li')
	$('#nav-drive4').find('li').each((_, value) => {
		$(value).find('.processArea').eq(0).html(`
			<div class="col me-2">
	            <div class="progress">
	                <div class="progress-bar green-btn progress-bar-striped progress-bar-animated" role="progressbar" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100" style="width: 1%">1%</div>
	            </div>
	        </div>`)
	})
		; (async function loopUploadFile() {
			for (let i = 0; i < newAry.length; i++) {
				await uploadFile(i, newAry[i]).then((result) => {
					if (!result.hasOwnProperty('svrealname')) {
						result.svrealname = result.dn.substring(result.dn.indexOf('=') + 1, result.dn.indexOf(','))
					}
					testAry.push({
						dn: result.dn,
						realPath: result.realPath,
						svrealname: result.svrealname,
						description: result.description,
						filesize: parseFloat(result.filesize / 1024).toFixed(2)
					})
					count++
					if (count === FILES.length) {
						insertFile(testAry)
					}
				}).catch(async (err) => {
					let errMessage = err
					if (err.toLowerCase().indexOf('nopermissionexception') !== -1) {
						errMessage = '權限不足'
					}
					await sweetAlertTipShow(FILES_driver[i].name + '上傳失敗', {
						text: '失敗原因: 「' + errMessage + '」'
					})
				})
			}
		})();
})

/**
 * 檔案已修改的預覽
 * fileAry:資料
 * id:div id
 * show:是否顯示XX
 */
function showEditFile(fileAry, id, show = true) {
	let fileHtml = '';
	for (let file of fileAry) {
		let isPic = false;
		let fileName = file.fileImage.split('.').pop().toLowerCase();
		// 檢查檔案類型
		for (const type in FILETYPES) {
			if (FILETYPES[type].includes(fileName)) {
				if (type === 'file-catalogy-04') {
					isPic = true
					break
				}
			}
		}

		fileHtml += `
		 	<div class="icon-d-file d-flex align-items-center fileNameContainer" title="${file.fileImage}"
			onclick="efolderFileDownloadCheck('${file.fileDn}')">
				<input type='hidden' name='fileDns' value='${file.fileDn}'/>
				<input type='hidden' name='fileImages' value='${file.fileImage}'/>
				<input type='hidden' name='realImages' value='${file.realImage}'/>
				<input type='hidden' name='fileSizes' value='${file.fileSize}'/>
				<input type='hidden' name='realPaths' value='${file.realPath}'/>
		         <div class="flex-shrink-0">
		          	 ${isPic ? '<img class="si-32" src="fileView.do?filePath=' + file.realPath + '&realName=' + file.realImage + '" alt="檔案損毀">' :
				'<span class="si ' + getFileTypeIconClass(file.fileImage) + '"></span>'}
		         </div>
		         <div class="icon-d-file-t flex-grow-1">
		             <p class="m-0 fileName">${file.fileImage}</p>
		             <small class="text-muted">${(parseInt(file.fileSize)/1024).toFixed(2)} KB</small>
		         </div>
		         ${show ? `<div class="flex-shrink-0">
		             <button class="btn-close btn-close-rounded" onclick='event.stopPropagation(); 
		             removeEditFile(this,"${file.fileDn}")'></button>
		         	</div>`: ``
			}
		    </div>`
	}

	$('#' + id).html(fileHtml)
}

/**
 * 上傳檔案
 * @param index {number} - li的位置
 * @param value {object} - li的DOM
 */
function uploadFile(index, value) {
	return new Promise((resolve, reject) => {
		//resolve的回傳在eval的裡面，跨檔案的異步程式
		let formData = new FormData();
		formData.append("lastModify", FILES[index].lastModified);
		formData.append("filename", FILES[index]);

		let xhr = new XMLHttpRequest();

		xhr.upload.addEventListener('progress', function(event) {
			//進度條功能實作
			if (event.lengthComputable) {
				let percentComplete = ((event.loaded / event.total) * 100) - 1;
				//document.getElementById('progress-bar').style.width = percentComplete + '%';
				//console.log('Upload Progress: ' + percentComplete.toFixed(2) + '%');
				//若檔案不是很大都會直接跑100%，但是100%之後還要判斷重複是否要覆蓋，會再等一下，所以這邊設定最多99%
				$(value).find('.processArea').eq(0).html(`
				<div class="col me-2">
	                <div class="progress">
	                    <div class="progress-bar green-btn progress-bar-striped progress-bar-animated" role="progressbar" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100" style="width: ${percentComplete}%">${percentComplete}%</div>
	                </div>
	            </div>`)
			}
		});

		xhr.onreadystatechange = async function() {
			if (xhr.readyState === 4 && xhr.status === 200) {
				//上傳完成後的處理
				if (xhr.responseText.indexOf('resolve') !== -1) {
					$(value).find('.processArea').eq(0).html(`
						<div class="col me-2">
			                <div class="progress">
			                    <div class="progress-bar green-btn progress-bar-striped progress-bar-animated" role="progressbar" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100" style="width: 100%">100%</div>
			                </div>
			            </div>`)
				} else {
					$(value).find('.processArea').eq(0).html(`
						<div class="col me-2 text-danger">
			                上傳失敗
			            </div>`)
				}
				await eval(xhr.responseText.replace(/<script.*?>|<\/script>/ig, ""));
			}
		}

		xhr.open("POST", "efolderFileUpload.do?calRule=guest&param=" + encodeURIComponent(DN));
		xhr.send(formData);
	})
}
