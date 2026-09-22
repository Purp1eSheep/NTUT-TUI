/**
 * @file 新版待辦事項、待辦類別相關function
 * @author gusty
 * @date 2024-01-24
 */

/**
 * 首頁modal
 * @param id {number} - 待辦事項id
 * @param title {string} - 待辦事項標題
 */
function taskItemShow(id, title) {
	dialogShow("taskItemShow.do?id=" + id, title, "modal-lg");
}

/**
 * 待辦事項列印
 * @param id {number} - 待辦事項id
 */
function printTask5(id = '') {
	window.open('task5Print.do?id=' + id)
}

/**
 * 待辦事項確定新增修改
 * @param id {number} - 待辦事項id
 */
function taskNewSave(id = '') {
	let subject = document.getElementById("taskSubject");
	if (subject.value.replace(/[\s　]+/g, "") == '') {
		sweetAlertTipShow('標題不可以空白')
		return
	} else {
		let taskDate = $('#taskDate').val().trim()
		let taskTime = $('#taskTime').val().trim()
		let taskDeadline = taskDate + ' ' + taskTime
		if (taskDate === '' || taskTime === '') {
			sweetAlertTipShow('日期和時間不可以空白')
			return
		}
		if (new Date() > new Date(taskDeadline)) {
			sweetAlertTipShow('日期不可為過去的時間')
			return
		}
		let taskItemCont = $('body').find('#taskItemCont').val().trim()
		let taskStatus = $('body').find('#taskStatus').val()===undefined?'0':$('body').find('#taskStatus').val()

		if (taskItemCont.length > 255 || taskItemCont.length === 0) {
			sweetAlertTipShow('內容不可為空，且最多填寫255個字')
			return
		}
		$('body').find('#defineBtn').attr('disabled', true)
	
		dojo.xhrPost({
			url: "taskSave.do?",
			form: "taskEditForm",
			content: {
				id,
				taskDeadline,
				taskStatus,
				taskContent: taskItemCont
			},
			load: function(response, ioArgs) {
				if (isNaN(response)) {
					let message = ''
					if (id === '') message = '新增成功'
					else message = '修改成功'
					notyf.open({
						type: 'info',
						message,
					});
					taskMain()
				} else {
					sweetAlertTipShow('選了太多傳送對象，超過系統限制「' + response + '」')
					$('body').find('#defineBtn').attr('disabled', false)
				}
			}
		});
	}
}

/**
 * 前往新增、修改畫面
 * @param id {number} - 待辦事項id
 */
function taskNewsEdit(id = '') {
	if ($('body').find('#mainTaskContent').length === 0) {
		taskMain()
		/*
		* 從首頁點修改會找不到修改div，然後就會報錯；dojoAjaxHref也不是return promise類型，故無法判斷何時完成。
		* 因此我只想到設一個定時器，每0.5秒找一次，找到就關掉定時器，繼續後續處理。
		*/
		let findMain = setInterval(() => {
			if ($('body').find('#mainTaskContent').length > 0) {
				dijit.byId("mainTaskContent").set("href", "task5Edit.do?id=" + id);
				showMain()
				dialogHide()
				clearInterval(findMain)
				findMain = null;
			}
		}, 500)
		setTimeout(()=>{
			if(findMain !== null){
				clearInterval(findMain)
				findMain = null;
			}
		},5000)
	} else {
		dijit.byId("mainTaskContent").set("href", "task5Edit.do?id=" + id);
		showMain()
	}
}

/**
 * 顯示詳細內容
 * @param show {boolean} - 是否隱藏、顯示待辦事項主要內容
 */
function showMain(show = false) {
	if (show) {
		//顯示待辦list、隱藏待辦主要區域
		$('#divTaskTypeContent').show()
		$('#divTaskContent').show()
		$('#mainTaskContent').hide()
		$('body').find('#showArea').hide().prevAll().show()
	} else {
		//隱藏待辦list、顯示待辦主要區域
		$('#divTaskTypeContent').hide()
		$('#divTaskContent').hide()
		$('#mainTaskContent').show()
	}
}

/**
 * 待辦類別顯示新增區域
 * @param hide {boolean} - 是否隱藏、顯示類別編輯區域
 */
function addTypeShow(hide = true) {
	$('body').find('#hideId').val('')
	$('body').find('#typeName').val('')
	$('body').find('#typeSort').val('')
	if (hide) {
		$('body').find('#inputArea').show()
	} else {
		$('body').find('#inputArea').hide()
	}
}

/**
 * 修改待辦類別
 * @param obj {object} - 點擊確定button的DOM
 * @param id {number} - 代辦類別的id
 */
function taskNewsTypeMdy(obj, id) {
	let nameArea = $(obj).parent().parent().parent().find('.nameArea').eq(0)
	let sortArea = $(obj).parent().parent().parent().find('.sortArea').eq(0)
	nameArea.html('<input class="form-control" type="text" data-origin="' + nameArea.text().trim() + '" value="' + nameArea.text().trim() + '" style="max-width: 360px;"/>')
	sortArea.html('<input class="form-control" type="number" data-origin="' + sortArea.text().trim() + '" value="' + sortArea.text().trim() + '" style="max-width: 64px;"/>')
	$(obj).hide().next().hide()
	$(obj).parent().append(`
      				<button type='button' class="btn correct-btn" role="button" title="儲存" onclick='taskTypeSave(${id},this)'>儲存</button>
					<button type='button' class="btn btn-close pt-3" onclick='closeTypeEdit(this)'></button>
      		`)
}

/**
 * 關閉種類編輯模式
 * @param obj {object} - 點擊X的DOM
 */
function closeTypeEdit(obj) {
	let nameArea = $(obj).parent().parent().parent().find('.nameArea').eq(0)
	let sortArea = $(obj).parent().parent().parent().find('.sortArea').eq(0)
	nameArea.html(nameArea.children().data('origin'))
	sortArea.html(sortArea.children().data('origin'))
	$(obj).prev().prev().show().prev().show()
	$(obj).prev().remove()
	$(obj).remove()
}

/**
 * 儲存待辦類型
 * @param id {number} - 待辦事項類別的id
 * @param obj {object} - 點擊確定的button的DOM
 */
function taskTypeSave(id = null, obj) {
	let name = ''
	let sort = ''
	if (id === null) {
		name = $('body').find('#typeName').val().trim()
		sort = $('body').find('#typeSort').val().trim()
	} else {
		name = $(obj).parent().parent().parent().find('.nameArea').eq(0).children().val().trim()
		sort = $(obj).parent().parent().parent().find('.sortArea').eq(0).children().val().trim()
	}
	if (name === "") {
		sweetAlertTipShow('名稱欄請勿空白')
		name.focus();
		return
	}
	if (sort === "" || isNaN(sort)) {
		sweetAlertTipShow('排序欄請輸入數字')
		sort.focus();
		return
	}

	dojo.xhrPost({
		url: "taskTypeSave.do",
		content: { id: id, name: name, sort: sort },
		load: function(response, ioArgs) {
			let message = ''
			if (id === null) message = '新增成功'
			else message = '修改成功'
			notyf.open({
				type: 'info',
				message
			});
			dojoAjaxHref("taskTypeManager.do");
		}
	});
}

/**
 * 刪除待辦類別
 * @param id {number} - 待辦事項類別id
 * @param name {string} - 要刪除的待辦類別名稱
 */
function taskTypeDel(id, name = null) {
	removeSweetAlertShow(name).then((result) => {
		if (result.isConfirmed) {
			dojo.xhrPost({
				url: "taskTypeDel.do",
				content: { id: id },
				load: function(response, ioArgs) {
					dojoAjaxHref("taskTypeManager.do");

					notyf.open({
						type: 'info',
						message: '刪除成功',
					});
				}
			});
		}
	})
}

/**
 * 組合下滑自動加載的html
 * @param taskAry {array} - 待辦事項陣列
 */
function nextPageDataShow(taskAry) {
	$('body').find('#spinnerArea').remove()

	let nextHtml = '';
	for (let task of taskAry) {
		task.endDate = moment(task.endDate, 'YYYY/MM/DD HH:mm:ssss').format('YYYY/MM/DD HH:mm')
		task.sendDate = moment(task.sendDate, 'YYYY/MM/DD HH:mm:ssss').format('YYYY/MM/DD HH:mm')
		let newSendDate = task.sendDate.substring(5)
		let priorityHtml = ''
		if (task.priority === 1) {
			priorityHtml += `<span class='icon-task'>最速件</span>`
		} else if (task.priority === 2) {
			priorityHtml += `<span class='icon-task2'>速　件</span>`
		} else {
			priorityHtml += `<span class='icon-task3'>普通件</span>`
		}
		nextHtml += `
		<li class="list-group-item list-group-item-action pe-sm-1" aria-current="true">
						<div class="row g-0 align-items-center showDeadline">
							<div class="col">
								<a href="javascript:void(0);" onclick='taskShow("${task.id}")'>
									<div>${task.subject}</div>
									<div class="text-muted">
										${task.fromName}
										${priorityHtml}
										&nbsp;-&nbsp;
										${newSendDate}
									</div>
								</a>
							</div>
							<div class="col-auto order-sm-last">
								<div class="dropdown">
								<a class="tb2" href="javascript:void(0);" role="button" id="dropdownMenu2" data-bs-toggle="dropdown"
											aria-expanded="false">
											<div class="tri icon-moreset"></div> <!-- <div class="d-none align-middle fs-7">排序</div> -->
										</a>
									<ul class="dropdown-menu" aria-labelledby="dropdownMenu2">
										<li><a href="javascript:void(0);" onclick='taskNewsEdit("${task.id}");'>
												<div class="dropdown-item dropdown-item-g">
													<span class="btn-icon btn-icon-edit"></span> <span class="align-middle"> 修改
													</span>
												</div>
										</a></li>
										<li><a href="javascript:void(0);" onclick='taskDel5("${task.id}","${task.subject}")'>
												<div class="dropdown-item dropdown-item-g">
													<span class="btn-icon btn-icon-delete"></span> <span class="align-middle"> 刪除 
													</span>
												</div>
										</a></li>
									</ul>
								</div>
							</div>
							<div class="col-sm-auto me-2">
								<div class="task-tag my-1">
									到期日:&nbsp;
									${moment(task.endDate, 'YYYY/MM/DD HH:mm').format('YYYY/MM/DD HH:mm')}
								</div>
							</div>
						</div>
					</li>
		`
	}
	$('body').find('#spinnerArea').remove()
	$('body').find('#taskListArea').append(nextHtml)
}

/**
 * 下載待辦附件壓縮檔
 * @param id {number} - 待辦事項id
 */
function taskZipDownload(id) {
	window.open('taskZipDownload.do?id=' + id)
}

/**
 * 刪除待辦事項
 * @param id {number} - 待辦事項id
 * @param id {string} - 待辦事項名稱
 */
function taskDel5(id, name = null) {
	removeSweetAlertShow(name).then((result) => {
		if (result.isConfirmed) {
			dojo.xhrPost({
				url: "taskDel.do",
				content: { id: id },
				load: function(response, ioArgs) {
					if ($('body').find('#mainTaskContent').length === 0) location.reload()
					else taskMain()
					notyf.open({
						type: 'info',
						message: '刪除成功',
					});
				}
			})
		}
	})
}

/**
 * 系統通知可以在觀看頁面修改狀態
 * @param id {number} - 待辦事項id
 * @param id {object} - 下拉選單的dom
 */
function editStatus(id, dom) {
	dojo.xhrPost({
		url: "taskSave.do?",
		content: {
			id,
			taskStatus: $(dom).val()
		},
		load: function(response, ioArgs) {
			if (isNaN(response)) {
				let message = ''
				if (id === '') message = '新增成功'
				else message = '修改成功'
				notyf.open({
					type: 'info',
					message,
				});
			} else {
				alert("選了太多傳送對象，超過系統限制「" + response + "」");
			}
		}
	});
}