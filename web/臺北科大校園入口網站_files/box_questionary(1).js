/**
 * 新版問卷、活動
 */
function questionaryResultNot(ques_dn, status, questionaryType="nomal") {
	var shtml = "";
	if(status == "2"){
		var btn1 = document.createElement("button");
		btn1.setAttribute("type", "button");
		btn1.setAttribute("class", "btn");
		btn1.setAttribute("id", "dialogModal");
		btn1.setAttribute("onClick", "questionaryResultNot('" + ques_dn + "')");
		var text1 = document.createTextNode("重整");
		btn1.appendChild(text1);
		shtml += btn1.outerHTML;
		var btn2 = document.createElement("button");
		btn2.setAttribute("type", "button");
		btn2.setAttribute("class", "btn correct-btn");
		btn2.setAttribute("id", "dialogModal");
		btn2.setAttribute("onClick", "dialogShow('questionaryNotificationForm.do?ques_dn=" + ques_dn + "','選擇稽催方式','modal-sm','','questionaryNotification()')");
		var text2 = document.createTextNode("通知");
		btn2.appendChild(text2);
		shtml += btn2.outerHTML;
	}
	dialogShow("questionaryResultNot.do?questionaryDn=" + ques_dn + "&type=" + document.getElementById("questionaryType").value, questionaryType==="test"? "未通過測驗" : "查看未填寫人", "modal-lg", "", "", shtml);
}
var questionType = ''

/**
 * 取得填寫人的設定頁面
 */
function filterTags(htmlString) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');
    const allElements = doc.body.querySelectorAll('*');

    allElements.forEach(el => {
        if (el.tagName.toLowerCase() !== 'img') {
            // 如果不是 img，則將其內容「展開」或是直接移除
            // 這裡使用 replaceWith(...el.childNodes) 可以保留文字但去掉標籤
            el.replaceWith(...el.childNodes);
        }
    });

    return doc.body.innerHTML;
}
function initForm(quesEntry = '', type = '', editBasic){
    questionType = type

    if(editBasic != null && editBasic !== ''){
        let sDate = $('#calDateStart').data('sdate')
        let eDate = $('#calDateEnd').data('edate')
        $('#calDateStart').val(moment(sDate, 'YYYY/MM/DD HH:mm').format('YYYY-MM-DDTHH:mm'))
        $('#calDateEnd').val(moment(eDate, 'YYYY/MM/DD HH:mm').format('YYYY-MM-DDTHH:mm'))
        return
    }

    if(quesEntry !== ''){
        let sDate = $('#calDateStart').data('sdate')
        let eDate = $('#calDateEnd').data('edate')
        $('#calDateStart').val(moment(sDate, 'YYYY/MM/DD HH:mm').format('YYYY-MM-DDTHH:mm'))
        $('#calDateEnd').val(moment(eDate, 'YYYY/MM/DD HH:mm').format('YYYY-MM-DDTHH:mm'))
        editShowFile(quesEntry)
        editShowQuestion(quesEntry, type)
        $('#getWriterInfoArea').load('questionAttrDisplay.do', {
            questionaryDn: quesEntry
        }, () => {
            //修改只會顯示已有屬性，若同時需要新增會有重複的屬性，所以要先過濾
            $('#getWriterInfoArea').find('.addLabel2').each(function(){
                let addLabel = $(this).text().trim()
                $('#getWriterInfoArea').find('.editLabel1').each((index, value) => {
                    if(addLabel === $(value).text().trim()){
                        $(this).parent().remove()
                        return false
                    }
                })

            })
        })
        $('#noticeArea').load('questionaryTargetDisplay.do', {
            questionaryDn: quesEntry,
			type: type
        }, () => {
            $('#questionMemberArea').html($('body').find('#existMemberArea').html())
        })
    }else{
        //時間區間預設30天內的
        //獲取30天後的日期
        const futureDate = moment().add(30, 'days')
        const formattedDate = futureDate.format('YYYY-MM-DDTHH:mm')
        $('#calDateStart').val(moment().format('YYYY-MM-DDTHH:mm'))
        $('#calDateEnd').val(formattedDate)
        $('#getWriterInfoArea').load('questionAttrDisplay.do')
        $('#noticeArea').load('questionaryTargetDisplay.do', {type: type})
        if($('#questionArea').html().trim() === ''){
            $('#questionArea').html(`<div class='mx-3 text-center text-danger my-2 fs-4 noQuestion'>尚無題目，請點選「新增題目」</div>`)
        }
    }
    setDropZone()
    Sortable.create(questionArea, {
        animation: 150,
        dragClass: 'my-handle'
    })
}

/**
 * 開啟連結問卷的modal
 */
function openLinkModal(){
    dialogShow('questionaryListPop.do?status=2&typeId=1&pop=1', "選擇欲連結的問卷", 'modal-lg');
}

/**
 * 發布對象
 */
function questionaryTarget5(dn, title){
    dialogShow("questionaryTarget.do?dn=" + encodeURIComponent(dn), title, "modal-lg");
}

/**
 * 發布對象新增人員
 */
function questionEditMember(){
    let dn = $('body').find('#dialogModal').eq(0).find('#questionaryDn').eq(0).val()

    let memberStr = ''
    $('body').find('#dialogModal').eq(0).find('#questionMemberArea').eq(0).find('.questionMember').each(function(){
        memberStr += $(this).val() + ';'
    })
    memberStr = memberStr.substring(0, memberStr.length - 1)

    $.post('questionaryMemberAdd.do', {
        questionaryDn: dn,
        memberDn: memberStr,
    }, (questionMember) => {
        dialogHide()
    }, 'json')
}

/**
 * 修改，取得問題並顯示
 */
async function editShowQuestion(questionDn = '', type = ''){
    const questionDataJson = await new Promise((resolve) => {
        $.get('questionDisplay.do', {
            questionaryDn: questionDn,
            type: '' + type
        }, result => resolve(result), 'json')
    })
    // console.log(questionDataJson)
    saveQuestionGroup(questionDataJson.groupList)
    let questionAry = questionDataJson.questionList
    //過濾題組裡的問題不要印出，並將該問題印出在題組裡
    questionAry = questionAry.filter((item) => {
        for(const group of questionDataJson.groupList){
            if(group.memberList.find(item2 => item2.bean.dn === item.bean.dn)){
                document.querySelectorAll('.groupCard').forEach((element) => {
                    if(element.dataset.dn === group.bean.dn){
                        if(element.querySelectorAll('.groupQuestionListArea')[0].querySelectorAll('.noQuestion').length > 0){
                            element.querySelectorAll('.groupQuestionListArea')[0].querySelectorAll('.noQuestion')[0].remove()
                        }
                        element.querySelectorAll('.groupQuestionListArea')[0].insertAdjacentHTML('beforeend', defaultQuestionCardHtml([item], type, element).trim())
                    }
                })
                return false;
            }
        }
        return true;
    })
    let questionHtml = defaultQuestionCardHtml(questionAry, type).trim();
    if(questionHtml === ''){
        $('#questionArea').html(`<div class='mx-3 text-center text-danger my-2 fs-4 noQuestion'>尚無題目，請點選「新增題目」</div>`);
    }else{
        $('#questionArea').html(questionHtml);
    }
    //動態產跳題選項
    groupAdjustment()

    //對動態產生的跳題選項顯示已經設定的跳題選項
    document.querySelectorAll('.jumpParent').forEach((element) => {
        const optionParent = element.closest('.questionMain')
        const optionValue = optionParent.querySelectorAll('.optionInput')[0].value.trim() +
            optionParent.querySelectorAll('.optionInput')[0].dataset.imageurl

        for(const current of questionAry){
            if(current.hasOwnProperty('relation')){
                let isAnswer = ''
                for(const key in current.relation){
                    if(optionValue === key && current.relation[key] !== ''){
                        document.querySelectorAll('.questionCard').forEach((element2) => {
                            if(element2.dataset?.fielddn.toLowerCase() === current.relation[key].toLowerCase()){
                                isAnswer = 'question-' + element2.dataset?.qid
                            }
                        })
                        document.querySelectorAll('.groupCard').forEach((element2) => {
                            if(element2.dataset?.dn.toLowerCase() === current.relation[key].toLowerCase()){
                                isAnswer = element2.dataset?.groupid
                            }
                        })
                        if(isAnswer){
                            element.querySelectorAll('option').forEach((element3) => {
                                if(element3.value === isAnswer){
                                    element3.selected = true
                                }
                            })
                        }
                    }
                }
            }
        }
    })
}

/**
 * 問卷題庫選題
 */
function addQuestionBank(){
    let questionIdArray = []
    $('body').find('input[name="questionBankId"]').each(function(){
        if($(this).is(':checked'))questionIdArray.push($(this).val())
    })
    $.post('questionBankPour.do', {
        questionaryDn: '',
        questionCheck: JSON.stringify(questionIdArray)
    }, (result) => {
        for(let questionBank of result){
            if(questionBank.votesMax === null)questionBank.votesMax = 0
            if(questionBank.votesMin === null)questionBank.votesMin = 0
            questionBank.svfieldrequire = questionBank.questionRequire + ''
            questionBank.svfieldtype = questionBank.questionType + ''
            questionBank.bean = {
                dn: ''
            }
            questionBank.svfieldname = questionBank.questionContent
            questionBank.svfieldwidth = '255'
            questionBank.svfieldoption = questionBank.questionOption
            questionBank.businessCategory = questionBank.questionAnswers
        }
        dialogHide()
        $('#questionArea').append(defaultQuestionCardHtml(result, questionType))
    }, 'json')
}

/**
 * 修改顯示附件
 */
async function editShowFile(quesEntry = '', returnType = ''){
    let attachmentHtml = ''

    //填寫表單顯示附件用
    if(returnType === 'edit'){
        for(let i = 0; i < fileAry.length; i++){
            let fileName = fileAry[i].name.split('.').pop().toLowerCase()
            let isPic = false
            // 檢查檔案類型
            for(const type in FILETYPES){
                if(FILETYPES[type].includes(fileName)){
                    if(type === 'file-catalogy-04'){
                        isPic = true
                        break
                    }
                }
            }

            if(isPic){
                attachmentHtml += `<div class="icon-d-file d-flex align-items-center">
            				        <div class="flex-shrink-0">
            				        	<img class='si' src="fileView.do?realName=${fileAry[i].realname}&filePath=/eip2-questionary/"/>
            				        </div>
            				        <div class="icon-d-file-t flex-grow-1">
            				            <p class="m-0">${fileAry[i].name}</p>
            				            <small class="text-muted">${(parseInt(fileAry[i].size) / 1024).toFixed(2)}KB</small>
            				        </div>
                                    <div class="flex-shrink-0">
                                        <button class="btn btn-download" onclick="eipFileDownload('${fileAry[i].realname}','${fileAry[i].name}','/eip2-questionary/')"></button>
                                    </div>
            				    </div>`
            }else{
                attachmentHtml += `<div class="icon-d-file d-flex align-items-center">
            		        <div class="flex-shrink-0">
            		            <span class="si ${getFileTypeIconClass(fileAry[i].name)}"></span>
            		        </div>
            		        <div class="icon-d-file-t flex-grow-1">
            		            <p class="m-0">${fileAry[i].name}</p>
            		            <small class="text-muted">${(parseInt(fileAry[i].size) / 1024).toFixed(2)}KB</small>
            		        </div>
                            <div class="flex-shrink-0">
                                <button class="btn btn-download" onclick="eipFileDownload('${fileAry[i].realname}','${fileAry[i].name}','/eip2-questionary/')"></button>
                            </div>
            		    </div>`
            }
        }
        return attachmentHtml
    }

    for(let i = 0; i < fileAry.length; i++){
        let fileName = fileAry[i].name.split('.').pop().toLowerCase()
        let isPic = false
        // 檢查檔案類型
        for(const type in FILETYPES){
            if(FILETYPES[type].includes(fileName)){
                if(type === 'file-catalogy-04'){
                    isPic = true
                    break
                }
            }
        }

        if(isPic){
            attachmentHtml += `<div class="icon-d-file d-flex align-items-center" onclick="eipFileDownload('${fileAry[i].realname}','${fileAry[i].name}','/eip2-questionary/')">
            				        <div class="flex-shrink-0">
            				        	<img class='si' src="fileView.do?realName=${fileAry[i].realname}&filePath=/eip2-questionary/"/>
            				        </div>
            				        <div class="icon-d-file-t flex-grow-1">
            				            <p class="m-0">${fileAry[i].name}</p>
            				            <small class="text-muted">${(parseInt(fileAry[i].size) / 1024).toFixed(2)}KB</small>
            				        </div>
            				        <div class="flex-shrink-0">
            				            <button class="btn-close btn-close-rounded" type='button' onclick="eipImagesDelete_question5(event,this,'${fileAry[i].realname}','${fileAry[i].name}','${quesEntry}')"></button>
            				        </div>
            				    </div>`
        }else{
            attachmentHtml += `<div class="icon-d-file d-flex align-items-center" onclick="eipFileDownload('${fileAry[i].realname}','${fileAry[i].name}','/eip2-questionary/')">
            		        <div class="flex-shrink-0">
            		            <span class="si ${getFileTypeIconClass(fileAry[i].name)}"></span>
            		        </div>
            		        <div class="icon-d-file-t flex-grow-1">
            		            <p class="m-0">${fileAry[i].name}</p>
            		            <small class="text-muted">${(parseInt(fileAry[i].size) / 1024).toFixed(2)}KB</small>
            		        </div>
            		        <div class="flex-shrink-0">
            		            <button class="btn-close btn-close-rounded" type='button' onclick="eipImagesDelete_question5(event,this,'${fileAry[i].realname}','${fileAry[i].name}','${quesEntry}','${fileAry[i].size}')"></button>
            		        </div>
            		    </div>`
        }
    }
    if(returnType !== '')return attachmentHtml
    $('#attachmentPreviewArea').html(attachmentHtml)
}

/**
 * 修改刪除已有檔案
 */
function eipImagesDelete_question5(event, obj, realname, name, dn, size){
    if(event){
        event.preventDefault()
        event.stopPropagation()
    }
    removeSweetAlertShow(name).then(result => {
        if(result.isConfirmed){
            dojo.xhrPost({
                url: "questionaryFileDel.do",
                content: {
                    dn: dn,
                    filename: name,
                    realname: realname,
                    size,
                },
                load: function(response, ioArgs){
                    $(obj).parents('.icon-d-file').eq(0).remove()
                    fileAry = fileAry.filter((item) => {
                        return item.realname != realname
                    })
                }
            })
        }
    })
}

/**
 * 設定檔案上傳的拖曳區域
 */
function setDropZone(){
    const dropZone = document.getElementById('mainFileDropContainer')

        // 防止瀏覽器預設行為
        ;['dragover', 'dragenter'].forEach(evt => {
            dropZone.addEventListener(
                evt,
                e => {
                    e.preventDefault()
                    e.stopPropagation()
                    dropZone.classList.add('dragHover')
                },
                false
            )
        })

        // 監聽拖曳離開
        ;['dragleave', 'dragend'].forEach(evt => {
            dropZone.addEventListener(
                evt,
                function(e){
                    e.preventDefault()
                    e.stopPropagation()
                    if(!this.contains(dropZone)){
                        // draggedElement 被放入 outerDiv
                        dropZone.classList.remove('dragHover')
                    }
                },
                false
            )
        })

    // 監聽放置檔案
    dropZone.addEventListener('drop', e => {
        e.preventDefault()
        e.stopPropagation()

        dropZone.classList.remove('dragHover')
        // 取得所有檔案
        const files = e.dataTransfer.files
        const dropArea = document.getElementById('questionAttachment')

        //拖曳檔案的值不會放到input file裡面，所以這邊要在額外處理把它放進去
        const fileArray = Array.from(dropArea.files)
        for(const file of files){
            fileArray.push(file)
        }
        const dataTransfer = new DataTransfer()
        fileArray.forEach(file => dataTransfer.items.add(file))
        if(!checkQuota(dataTransfer.files, 'title'))return
        dropArea.files = dataTransfer.files

        // 處理檔案(例如: 上傳至伺服器)
        attachmentChange(e)
    })
}

/**
 * 判斷檔案大小是否符合
 */
function checkQuota(files, question = ''){
    let questionQuota = 0
    if(question === 'title'){
        //問卷附件的大小限制
        //後端有東西會擋檔案大小，不知哪裡設定的，最大就是10MB
        //uploadQuota是擋案總容量
        questionQuota = $('#uploadQuota').data('uploadquota')
    }else if(question === 'option'){
        questionQuota = 2
    }
    let fileQuota = 0
    let singalBig = false
    for(let file of files){
        if(file.size > 10485760){
            singalBig = true
            break
        }
        fileQuota += (file.size / (1024 * 1024))
    }

    if(singalBig){
        sweetAlertTipShow('', {
            text: '單一檔案大小不能超過10MB',
        })
        return false
    }

    if(fileQuota > questionQuota)return false
    else return true
}

/**
 * 新增表單
 */
function addQuestionAry(status = 'draft'){
    const formData = new FormData(document.getElementById('questionaryBasicForm')) //從表單創建FormData對象
    const jsonObject = {}

	// 將FormData鍵值對添加到JSON對象
    formData.forEach((value, key) => {
		// 如果該 key 已經存在
	    if (jsonObject.hasOwnProperty(key)) {
	        // 轉成陣列（如果還不是陣列）
	        if (!Array.isArray(jsonObject[key])) {
	            jsonObject[key] = [jsonObject[key]];
	        }
	        // 推入新值
	        jsonObject[key].push(value);
	    } else {
	        // 第一次出現，直接賦值
	        jsonObject[key] = value;
	    }
    })

    //後端接收時間參數拆成一堆，不知是做什麼的
    const startDateTime = jsonObject.calDateStart
    const endDateTime = jsonObject.calDateEnd
    jsonObject.calDateStart = moment(startDateTime).format('YYYY/MM/DD')
    jsonObject.calDateEnd = moment(endDateTime).format('YYYY/MM/DD')
    jsonObject.calTimeStart = moment(startDateTime).format('HH:mm')
    jsonObject.calTimeEnd = moment(endDateTime).format('HH:mm')
    jsonObject.type = document.getElementById('questionaryTypeId').value
    jsonObject.deadline = moment(startDateTime).format('YYYY/MM/DD HH:mm') + ';' + moment(endDateTime).format('YYYY/MM/DD HH:mm')

    const errorMsg = checkQuestionFrom(jsonObject, status)
    if(errorMsg !== ''){
        sweetAlertTipShow('', {
            html: errorMsg,
        })
        return
    }
    //題組名稱可能會有空白的，所以在判斷看是不是空的
    let groupNameIsBlank = false
    Array.from(document.querySelectorAll('.groupName')).some((item) => {
        if(item.innerHTML.trim() === ''){
            groupNameIsBlank = true
            return true
        }
        return false
    })
    if(groupNameIsBlank){
        sweetAlertTipShow('', {
            html: '題組名稱不可為空',
        })
        return
    }

    if(buildQuestionAry() === '')return

    //一般問卷把分數、重考設為空
    if(jsonObject.scoreQa === '0' && jsonObject.questionaryTypeId === '1'){
        jsonObject.score = ''
        jsonObject.retestLimit = ''
    }

    sendFormData(jsonObject, status)
}

/**
 * 送出表單
 * @param {json} jsonForm
 */
function sendFormData(jsonForm, status){
    let showMsg = ''
    if(status === 'draft')showMsg = '草稿保存中，請稍後...'
    if(status === 'publish')showMsg = '預覽處理中，請稍後...'
    $.blockUI({
        message: `<div class='text-center fs-5 mb-3'>${showMsg}</div>
                    <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden"></span>
                </div>`,
        css: {
            padding: '1rem',
            border: '0',
            'border-radius': '.5rem',
            'box-shadow': '0 .125rem .25rem rgba(0, 0, 0, .075)',
        },
        overlayCSS: {
            backgroundColor: 'rgb(0 0 0 / 80%)',
        },
    })
    /**
     * 1.新增基本資料，取得dn
     * 2.用dn上傳附件圖片&用dn上傳連結的問卷
     * (有題組要上傳題組)
     * 3.用dn上傳問題
     * (有題組要把上傳後的問題加入題組)
     * (有跳題要處理跳題設定)
     * 4.用dn上傳人員
     * 5.用dn上傳填寫人資訊
     * final.用dn發布(questionaryPublish)、儲存
     */
    //開始送出問卷基本資料
    $.post('questionaryAdd.do', jsonForm, async(result) => {
        if(result.success){
            //問卷送出成功後，取得dn
            const questionaryDn_input = $('#questionaryDn').val()
            const questionaryDn = jsonForm.questionaryDn !== '' ? jsonForm.questionaryDn : result.questionaryDn

            try {
                //組合要上傳的檔案ary，並開始上傳附件
                let prepareUploadAry = buildAttachmentAry(questionaryDn).concat(buildLinkAry(questionaryDn))
                await executeSequentially(prepareUploadAry)

                //如果有題組，要上傳題組
                if($('body').find('.groupCard').length > 0){
                    await executeSequentially(buildQuestionGroupSaveAry(questionaryDn))
                }

                //組合要上傳的問題ary，並開始上傳問題
                const questionAry = buildQuestionAry(questionaryDn)
                let sendQuestionAry = []
                for(let i = 0; i < questionAry.length; i++){
                    questionAry[i].questionaryDn = questionaryDn;
					sendQuestionAry.push(() => {
					    return new Promise((resolve, reject) => {
					        $.ajax({
					            url: 'questionaryFieldAdd.do',
					            type: 'POST',
					            data: questionAry[i],
					            traditional: true,
					            success: function(resultQu){
					                $('body').find('.questionCard').eq(i).data('fielddn', resultQu);
					                resolve(resultQu);
					            },
					            error: function(xhr, status, error){
					                reject(error);
					            }
					        });
					    });
					})
                }
                await executeSequentially(sendQuestionAry)

                //如果有題組，要將上傳後的問題加入題組
                if($('body').find('.groupCard').length > 0){
                    await executeSequentially(buildQuestionGroupAddQuestion(1))
                }

                //處理跳題設定
                const hasJump = document.querySelectorAll('.hasJump').length > 0 ? true : false
                if(hasJump){
                    await executeSequentially(buildQuestionJumpSetAry())
                }

                //上傳填寫人資訊
                await $.post('questionaryAttrAdd.do', {
                    attrRealName: JSON.stringify(buildWriterInfo(questionaryDn)),
                    questionaryDn: questionaryDn
                })
				$('#getWriterInfoArea').load('questionAttrDisplay.do', {
					questionaryDn: questionaryDn
				});
                //上傳發布對象
                await $.post('questionaryMemberAdd.do', {
                    questionaryDn: questionaryDn,
                    memberDn: buildMemberParam(),
                })

                //處理通知設定
                let noticeAry = []
                $('body').find('.noticeInput').each(function(){
                    if($(this).is(':checked'))noticeAry.push($(this).val())
                })
                await $.post('questionaryRealTimeSave.do', {
                    noticeMethod: JSON.stringify(noticeAry),
                    questionaryDn: questionaryDn,
                    type: questionType
                })

                $.unblockUI()
                if(status === 'draft'){
                    if($('#questionaryDn').val() === ''){
                        $('#questionaryDn').val(questionaryDn)
                    }
                    sweetAlertTipShow('儲存成功')
                }else if(status === 'publish'){
                    questionaryPreview5(questionaryDn, questionType)
                }
            } catch(err){
                console.log(err)
                sweetAlertTipShow('發生錯誤', { text: '請聯繫管理員' })
                $.unblockUI()
            }
        }else{
            sweetAlertTipShow(result.returnMsg)
            $.unblockUI()
        }
        // 送出基本資料的回傳訊息範例
        // {
        //     "returnMsg": "新增完成，請繼續編輯內容",
        //     "success": true,
        //     "questionaryDn": "ou=eipdk04301716537727200,ou=activity,OU=ldaproot,OU=ldapConfig,DC=AD,DC=lhu,DC=edu,DC=tw"
        // }
    }, 'json')
}

/**
 * 送出修改過的基本資料
 */
function sendEditBasic(){
    const formData = new FormData(document.getElementById('questionaryBasicForm')) //從表單創建FormData對象
    const jsonObject = {}

	// 將FormData鍵值對添加到JSON對象
    formData.forEach((value, key) => {
		// 如果該 key 已經存在
	    if (jsonObject.hasOwnProperty(key)) {
	        // 轉成陣列（如果還不是陣列）
	        if (!Array.isArray(jsonObject[key])) {
	            jsonObject[key] = [jsonObject[key]];
	        }
	        // 推入新值
	        jsonObject[key].push(value);
	    } else {
	        // 第一次出現，直接賦值
	        jsonObject[key] = value;
	    }
    })
	console.log(jsonObject);

    /*formData.forEach((value, key) => {
        jsonObject[key] = value // 將FormData鍵值對添加到JSON對象
    })*/

    const startDateTime = jsonObject.calDateStart;
    const endDateTime = jsonObject.calDateEnd;
    jsonObject.calDateStart = moment(startDateTime).format('YYYY/MM/DD');
    jsonObject.calDateEnd = moment(endDateTime).format('YYYY/MM/DD');
    jsonObject.calTimeStart = moment(startDateTime).format('HH:mm');
    jsonObject.calTimeEnd = moment(endDateTime).format('HH:mm');
    jsonObject.type = document.getElementById('questionaryTypeId').value;
    jsonObject.formStatus = document.getElementById('status').value;
    jsonObject.deadline = moment(startDateTime).format('YYYY/MM/DD HH:mm') + ';' + moment(endDateTime).format('YYYY/MM/DD HH:mm');

    const errorMsg = checkQuestionFrom(jsonObject, 'editBasic');
    if(errorMsg !== ''){
        sweetAlertTipShow('', {
            html: errorMsg,
        })
        return
    }

    $.post('questionaryAdd.do', jsonObject, (result) => {
        if(result.success){
            questionaryIndex(questionAryMgr, questionType)
            dialogHide()
        }else{
            sweetAlertTipShow('發生錯誤', {
                html: result.returnMsg
            })
        }
    }, 'json')
}
//====編輯問卷========
function questionaryEdit(q_dn, type, editBasic) {
	var param = '';
	if(type !== undefined){
		param = "?questionaryDn=" + q_dn + "&type=" + type;
	}else{
		param = "?questionaryDn=" + q_dn + "&type=" + document.getElementById("questionaryType").value;
	}
	if(editBasic !== undefined){
		dialogShow("questionaryEdit.do" + param + "&editBasic=" + editBasic, "修改設定", "modal-xl");
		return;
	}
	dojoAjaxHref("questionaryEdit.do" + param);
}
function questionaryMember(target) {
	let questionDn = $('#questionaryDn').val() === undefined ? '' : $('#questionaryDn').val();
	let newDns = '';
	const orgCb = document.getElementsByName("orgChk");
	const uid = document.querySelector('#muid').value;
	let memberHtml = '';
	for (let i = 0; i < orgCb.length; i++) {
		if (orgCb[i].checked) {
			const dn = $(orgCb[i]).val();
			const name = document.getElementById(dn).value;
			const imgUrl = orgCb[i].parentElement.querySelector("img").src;
			console.log(name+":"+imgUrl);
			if(dn.includes(uid)){
				sweetAlertTipShow(i18nGetMessage("event.view.questionaryPublisherDefaultTarget", "「發布者」為預設「發布對象」，不必另外新增。"));
				return;
			}

			let duplicate = false;
			$('body').find('input[type="hidden"].questionMember').each(function() {
				if ($(this).val().toLowerCase() === dn.toLowerCase()) {
					duplicate = true;
					return false;
				}
			})
			if (duplicate) continue;

			if(questionDn === ''){
				memberHtml += '<div class="grey-box mx-1 my-1">' +
                '<div class="photo-img"><img class="questionMemberPhoto" src="' + imgUrl + '" alt="" /></div>' +
                '<div class="text-ellipsis -webkit-text-ellipsis align-middle mx-2" title="' + name + '">' + name + '</div>' +
                '<input type="hidden" class="questionMember" value="' + dn + '"/>' +
                '<button type="button" class="ms-auto btn-close btn-close-rounded" onclick="removeQuestionMember(this)"></button>' +
              	'</div>';
			}else{
				newDns += dn+";"
				memberHtml += '<div class="grey-box mx-1 my-1">' +
                '<div class="photo-img"><img class="questionMemberPhoto" src="' + imgUrl + '" alt="" /></div>' +
                '<div class="text-ellipsis -webkit-text-ellipsis align-middle mx-2" title="' + name + '">' + name + '</div>' +
                '<input type="hidden" class="questionMember" value="' + dn + '"/>' +
                '<button type="button" class="ms-auto btn-close btn-close-rounded" onclick="questionaryMemberDel(\''+dn+'\',this)"></button>' +
              	'</div>';
			}
		}
	}
	if(target !== undefined) {
		$('body').find('#dialogModal').eq(0).find('#questionMemberArea').eq(0).append(memberHtml);
		dialogHide2();
	}else{
		$('#questionMemberArea').eq(0).append(memberHtml);
		dialogHide();
	} 
	if(questionDn !== ""){
		dojo.xhrPost({
			url: "questionaryMemberAdd.do",
			content: { memberDn: newDns, questionaryDn: questionDn },
			handleAs: "json",
			load: function(response, ioArgs) {
			}
		})
	}
}
function memberImportForm(quota) {
	var dn = document.getElementById("questionaryDn").value;
	var shtml = "<p><a href='memberExport.do' target='_blank'>====&gt;&nbsp;格式範例文件下載&nbsp;&lt;====</a></p>";
	dialogShow("fileUploadForm.do?uploadQuota=" + quota + "&otherParam=" + encodeURIComponent(dn) + "&shtml=" + encodeURIComponent(shtml) + "&jscript=memberImport('" + quota + "')", "匯入名單");
}
function memberImport(quota) {
	var fileName = document.getElementById("filename");
	if (fileName.value == "") {
		alert("請選擇檔案上傳。");
	} else {
		var lastIndex = fileName.value.lastIndexOf(".");
		var fileType = fileName.value.substring(lastIndex + 1).toLowerCase();
		if (fileType == 'csv') {
			var dn = document.getElementById("param").value;
			document.getElementById("showZone").innerHTML = "<img src='images/bar.gif'>";
			document.getElementById("uploadBtn").value = "匯入中...";
			document.getElementById("uploadBtn").disabled = true;
			dojo.io.iframe.send({
				form: "uploadForm",
				url: "memberImport.do?uploadQuota=" + quota + "&param=" + encodeURIComponent(dn),
				handleAs: "html", //response type from the server
				handle: function(response, ioArgs) {
					if(dn !== ""){
						questionaryEdit(dn,questionType);
					}
				}
			});
		} else {
			alert("上傳檔案格式不符！\n請重新確認....");
		}
	}
}
/**
 * 組合要上傳的填寫人資訊
 */
function buildWriterInfo(questionaryDn){
    let writerInfoAry = [];
    $("#getWriterInfoArea").find(".writerInfo").each(function(){
        if($(this).is(":checked")){
			var dn = $(this).attr("data-dn");
            if(typeof dn == "undefined"){
                writerInfoAry.push($(this).val())
            }
        }else{
			var dn = $(this).attr("data-dn");
            if(typeof dn !== "undefined"){
                //刪除操作
                dojo.xhrPost({
                    url: "questionaryAttrDel.do",
                    content: {fieldDn: $(this).attr("data-dn")},
                    load: function(){
						$('#getWriterInfoArea').load('questionAttrDisplay.do', {
							questionaryDn: questionaryDn
						});
					}
                })
            }
        }
    });
    return writerInfoAry;
}

/**
 * 組合要上傳的人員參數
 */
function buildMemberParam(){
    let memberStr = ''
    $('#questionMemberArea').find('.questionMember').each(function(){
        memberStr += $(this).val() + ';'
    })
    memberStr = memberStr.substring(0, memberStr.length - 1)

    return memberStr
}

/**
 * 添加新的連結問卷
 */
function addQuestionLink(dn, name){
    let newLinkHtml = ''
    let exist = false
    $('#linkArea').find('li').each(function(){
        if($(this).data('dn') === dn){
            exist = true
            return false
        }
    })
    if(exist){
        dialogHide()
        return
    }
    newLinkHtml += `
        <li class="list-group-item linkQuestion newLinkQuestion" data-dn="${dn}">
            <div class="d-flex align-items-center">
                <div class="text-truncate me-2">
                    <a href="javascript:void(0);" onclick='questionaryLink5("${dn}","${name}")'>${name}</a>
                </div>
                <div class="ms-auto">
                    <button class="btn-close btn-close-rounded" type="button" onclick='removeLinkQuestion(this)'></button>
                </div>
            </div>
        </li>`
    $('#linkArea').append(newLinkHtml)
    dialogHide()
}

/**
 * 移除連結的問卷
 */
function removeLinkQuestion(obj){
    $(obj).parents('.linkQuestion').eq(0).remove()
}

/**
 * 移除已連結的問卷
 */
function questionaryLinkDel5(obj, linkDn, name){
    let dn = $('#questionaryDn').val()
    removeSweetAlertShow(name).then(result => {
        if(result.isConfirmed){
            dojo.xhrPost({
                url: "questionaryLinkDel.do",
                content: { dn: dn, linkDn: linkDn },
                load: function(response, ioArgs){ }
            })
            $(obj).parents('.linkQuestion').eq(0).remove()
        }
    })
}

/**
 * 連結的問卷預覽
 */
function questionaryLink5(dn, name, input = '', userId){
	let userIdParam = "";
	if(userId){
		userIdParam = "&userId=" + userId;
	}
    if(input === ''){
        dialogShow("questionaryInputForm.do?questionaryDn=" + dn + "&type=" + questionType + "&publishPreview=preview" + userIdParam, name, 'modal-lg')
    }else{
        dialogShow("questionaryInputForm.do?questionaryDn=" + dn + "&type=" + questionType + userIdParam, name, 'modal-lg')
    }
}

/**
 * 問卷填寫完成送出
 */
function questionaryInput5(dn, type, userId, random){
    var theFieldNames = document.getElementsByName("fieldName")
    var theFieldTypes = document.getElementsByName("fieldType")
    var theFieldRequires = document.getElementsByName("fieldRequire")
    var theFieldSorts = document.getElementsByName("fieldSort")
    var votesMins = document.getElementsByName("votesMin")
    var bPass = true
    var kvStr = {}
    if(theFieldNames.length == 0){
        sweetAlertTipShow("系統忙碌中，請稍後再試。")
        return
    }
    for(i = 0; i < theFieldNames.length; i++){
        var key = "ans" + theFieldSorts[i].value
        if(document.getElementById("divEnabled_" + theFieldNames[i].value)&& document.getElementById("divEnabled_" + theFieldNames[i].value).style.display == "none"){
            kvStr[key] = ""
        }else{
            if(type == '9' && theFieldTypes[i].value == "0"){
                if(theFieldRequires[i].value == "1" && !document.getElementById("divAttachment" + theFieldSorts[i].value).hasChildNodes()){
                    sweetAlertTipShow("「問題" + theFieldSorts[i].value + "」請上傳檔案。")
                    bPass = false
                    break
                }else{
                    var fileImages = document.getElementsByName("fileImages" + theFieldSorts[i].value)
                    var realImages = document.getElementsByName("realImages" + theFieldSorts[i].value)
                    var attachments = ""
                    if(fileImages.length > 0){
                        for(var f = 0; f < fileImages.length; f++){
                            attachments += ",<file name=\"" + fileImages[f].value + "\" realname=\"" + realImages[f].value + "\"/>"
                        }
                        attachments = attachments.substring(1)
                    }
                    kvStr[key] = attachments
                }
            }else if(theFieldTypes[i].value == "1" || theFieldTypes[i].value == "2"){
                //====若是text或textarea========
                if(theFieldRequires[i].value == "1" && document.getElementById(theFieldNames[i].value).value == ""){
                    sweetAlertTipShow("請輸入「問題" + theFieldSorts[i].value + "」。")
                    bPass = false
                    break
                }else{
                    kvStr[key] = document.getElementById(theFieldNames[i].value).value.replace(/,/g, "，")
                }
            }else if(theFieldTypes[i].value == "3"){
                //====若是radio========
                var theRadios = document.getElementsByName(theFieldNames[i].value)
                var theRadioValue = ""
                for(j = 0; j < theRadios.length; j++){
                    if(theRadios[j].checked){
                        if(theRadios[j].value.indexOf("~~OTHER") != 0){
                            //====一般選項========
                            theRadioValue = theRadios[j].value
                        }else if(theRadios[j].value == "~~OTHER"){
                            //====標準[其他]選項========
                            var theOtherText = document.getElementById(theFieldNames[i].value + "_other")
                            theRadioValue = "其他：" + theOtherText.value.replace(/,/g, "，")
                        }else{
                            //====非標準[其他]選項========
                            var theOtherText = document.getElementById(theFieldNames[i].value + "_other")
                            theRadioValue = theRadios[j].value.substring(7) + theOtherText.value.replace(/,/g, "，")
                        }
                    }
                }
                if(theFieldRequires[i].value == "1" && theRadioValue == ""){
                    sweetAlertTipShow("請輸入「問題" + theFieldSorts[i].value + "」。")
                    bPass = false
                    break
                }else{
                    kvStr[key] = theRadioValue
                }
            }else if(theFieldTypes[i].value == "4"){
                //====若是checkbox========
                var theCheckboxs = document.getElementsByName(theFieldNames[i].value)
                var theCheckboxValue = ""
                var theCheckboxCount = 0
                for(j = 0; j < theCheckboxs.length; j++){
                    if(theCheckboxs[j].checked){
                        if(theCheckboxs[j].value.indexOf("~~OTHER") != 0){
                            //====一般選項========
                            theCheckboxValue += theCheckboxs[j].value.replace(/(?<=\d),(?=\d)/g, "").replace(/,/g, "，") + ",";
                        }else if(theCheckboxs[j].value == "~~OTHER"){
                            //====標準[其他]選項========
                            var theOtherText = document.getElementById(theFieldNames[i].value + "_other")
                            theCheckboxValue += "其他：" + theOtherText.value.replace(/,/g, "，")
                        }else{
                            //====非標準[其他]選項========
                            var theOtherText = document.getElementById(theFieldNames[i].value + "_other")
                            theCheckboxValue = theCheckboxs[j].value.substring(7) + theOtherText.value.replace(/,/g, "，")
                        }
                        theCheckboxCount++
                    }
                }
                if(votesMins[i] != null && votesMins[i].value > theCheckboxCount){
                    sweetAlertTipShow("問題" + theFieldSorts[i].value + "填答項目不足。")
                    bPass = false
                    break
                }else if(theFieldRequires[i].value == "1" && theCheckboxValue == ""){
                    sweetAlertTipShow("請輸入「問題" + theFieldSorts[i].value + "」。")
                    bPass = false
                    break
                }else{
                    kvStr[key] = theCheckboxValue
                }
            }else if(theFieldTypes[i].value == "5"){
                //====若是select========
                var theFieldValue = document.getElementById(theFieldNames[i].value).value
                if(theFieldValue == "~~OTHER"){
                    theFieldValue = "其他"
                }else if(theFieldValue.indexOf("~~OTHER") == 0){
                    theFieldValue = theFieldValue.substring(7, theFieldValue.length)
                }
                kvStr[key] = theFieldValue
            }else if(theFieldTypes[i].value == "6"){
                if(document.getElementById(theFieldNames[i].value)){
                    kvStr[key] = document.getElementById(theFieldNames[i].value).value
                }else{
                    var theRadios = document.getElementsByName(theFieldNames[i].value)
                    var theRadioValue = ""
                    for(j = 0; j < theRadios.length; j++){
                        if(theRadios[j].checked)
                            theRadioValue = theRadios[j].value
                    }
                    kvStr[key] = theRadioValue
                }
            }else if(theFieldTypes[i].value == "8"){
                // 標準版 檔案上傳
                if(theFieldRequires[i].value == "1" && !document.getElementById("divAttachment" + theFieldSorts[i].value).hasChildNodes()){
                    sweetAlertTipShow("「問題" + theFieldSorts[i].value + "」請上傳檔案。")
                    bPass = false
                    break
                }else{
                    var fileImages = document.getElementsByName("fileImages" + theFieldSorts[i].value)
                    var realImages = document.getElementsByName("realImages" + theFieldSorts[i].value)
                    var attachments = ""
                    if(fileImages.length > 0){
                        for(var f = 0; f < fileImages.length; f++){
                            attachments += ",<file name=\"" + fileImages[f].value + "\" realname=\"" + realImages[f].value + "\" />"
                        }
                        attachments = attachments.substring(1)
                    }
                    kvStr[key] = attachments
                }
            }
        }
    }
    if(bPass){
        $.blockUI({
            message: `<div class='text-center fs-5 mb-3'>送出中...請稍後</div>
                    <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden"></span>
                </div>`,
            css: {
                padding: '1rem',
                border: '0',
                'border-radius': '.5rem',
                'box-shadow': '0 .125rem .25rem rgba(0, 0, 0, .075)',
            },
            overlayCSS: {
                backgroundColor: 'rgb(0 0 0 / 80%)',
            },
        })
        var theBtn = document.getElementById("questionaryInputFormBtn")
        theBtn.disabled = true
        kvStr["questionaryDn"] = dn
        kvStr["type"] = type
        var url = "questionaryInput.do"
        if(userId){
            kvStr["userId"] = userId
            kvStr["random"] = random ? random : 0
            url = "questionaryResultMdy.do"
        }

        dojo.xhrPost({
            url: url,
            content: kvStr,
            handleAs: "json",
            load: function(response, ioArgs){
				$.unblockUI();
                if(location.href.indexOf("cloudPortal.do") !== -1){
                    dijit.byId("floatingBoxParentContainer").refresh();
                    //questionaryIndex(questionAryMgr, type)
                }else if(location.href.indexOf('loginFromQues.do') !== -1){
                    sweetAlertTipShow('送出成功').then(() => {
                        location.reload();
                    })
                }
            }
        })
    }
}

/**
 * 問卷填寫完成送出-modal
 */
function questionaryInput5_modal(dn, type = '', userId, random){
    var dialogModal = document.getElementById("dialogModal")
    if(type === '')type = '1'

    var theFieldNames = dialogModal.querySelectorAll("[name='fieldName']")
    var theFieldTypes = dialogModal.querySelectorAll("[name='fieldType']")
    var theFieldRequires = dialogModal.querySelectorAll("[name='fieldRequire']")
    var theFieldSorts = dialogModal.querySelectorAll("[name='fieldSort']")
    var votesMins = dialogModal.querySelectorAll("[name='votesMin']")
    var bPass = true
    var kvStr = {}

    if(theFieldNames.length == 0){
        sweetAlertTipShow("系統忙碌中，請稍後再試。")
        return
    }

    for(var i = 0; i < theFieldNames.length; i++){
        var key = "ans" + theFieldSorts[i].value
        var divEnabled, divAttachment, fieldElement;
		try{
			divEnabled = dialogModal.querySelector("#divEnabled_" + theFieldNames[i].value)
			divAttachment = dialogModal.querySelector("#divAttachment" + theFieldSorts[i].value)
			fieldElement = dialogModal.querySelector("#" + theFieldNames[i].value)
		}catch(e){
			console.log(e.message);
			continue;
		}
        if(divEnabled && divEnabled.style.display == "none"){
            kvStr[key] = ""
        }else{
            if(type == '9' && theFieldTypes[i].value == "0"){
                if(theFieldRequires[i].value == "1" && !divAttachment.hasChildNodes()){
                    sweetAlertTipShow("「問題" + theFieldSorts[i].value + "」請上傳檔案。")
                    bPass = false
                    break
                }else{
                    var fileImages = dialogModal.querySelectorAll("[name='fileImages" + theFieldSorts[i].value + "']")
                    var realImages = dialogModal.querySelectorAll("[name='realImages" + theFieldSorts[i].value + "']")
                    var attachments = ""
                    if(fileImages.length > 0){
                        for(var f = 0; f < fileImages.length; f++){
                            attachments += ",<file name=\"" + fileImages[f].value + "\" realname=\"" + realImages[f].value + "\"/>"
                        }
                        attachments = attachments.substring(1)
                    }
                    kvStr[key] = attachments
                }
            }else if(theFieldTypes[i].value == "1" || theFieldTypes[i].value == "2"){
                // 若是text或textarea
                if(theFieldRequires[i].value == "1" && fieldElement.value == ""){
                    sweetAlertTipShow("請輸入「問題" + theFieldSorts[i].value + "」。")
                    bPass = false
                    break
                }else{
                    kvStr[key] = fieldElement.value.replace(/,/g, "，")
                }
            }else if(theFieldTypes[i].value == "3"){
                // 若是radio
                var theRadios = dialogModal.querySelectorAll("[name='" + theFieldNames[i].value + "']")
                var theRadioValue = ""
                for(var j = 0; j < theRadios.length; j++){
                    if(theRadios[j].checked){
                        if(theRadios[j].value.indexOf("~~OTHER") != 0){
                            // 一般選項
                            theRadioValue = theRadios[j].value
                        }else if(theRadios[j].value == "~~OTHER"){
                            // 標準[其他]選項
                            var theOtherText = dialogModal.querySelector("#" + theFieldNames[i].value + "_other")
                            theRadioValue = "其他：" + theOtherText.value.replace(/,/g, "，")
                        }else{
                            // 非標準[其他]選項
                            var theOtherText = dialogModal.querySelector("#" + theFieldNames[i].value + "_other")
                            theRadioValue = theRadios[j].value.substring(7) + theOtherText.value.replace(/,/g, "，")
                        }
                    }
                }
                if(theFieldRequires[i].value == "1" && theRadioValue == ""){
                    sweetAlertTipShow("請輸入「問題" + theFieldSorts[i].value + "」。")
                    bPass = false
                    break
                }else{
                    kvStr[key] = theRadioValue
                }
            }else if(theFieldTypes[i].value == "4"){
                // 若是checkbox
                var theCheckboxs = dialogModal.querySelectorAll("[name='" + theFieldNames[i].value + "']")
                var theCheckboxValue = ""
                var theCheckboxCount = 0
                for(var j = 0; j < theCheckboxs.length; j++){
                    if(theCheckboxs[j].checked){
                        if(theCheckboxs[j].value.indexOf("~~OTHER") != 0){
                            // 一般選項
                            theCheckboxValue += theCheckboxs[j].value + ","
                        }else if(theCheckboxs[j].value == "~~OTHER"){
                            // 標準[其他]選項
                            var theOtherText = dialogModal.querySelector("#" + theFieldNames[i].value + "_other")
                            theCheckboxValue += "其他：" + theOtherText.value.replace(/,/g, "，")
                        }else{
                            // 非標準[其他]選項
                            var theOtherText = dialogModal.querySelector("#" + theFieldNames[i].value + "_other")
                            theCheckboxValue = theCheckboxs[j].value.substring(7) + theOtherText.value.replace(/,/g, "，")
                        }
                        theCheckboxCount++
                    }
                }
                if(votesMins[i] != null && votesMins[i].value > theCheckboxCount){
                    sweetAlertTipShow("問題" + theFieldSorts[i].value + "填答項目不足。")
                    bPass = false
                    break
                }else if(theFieldRequires[i].value == "1" && theCheckboxValue == ""){
                    sweetAlertTipShow("請輸入「問題" + theFieldSorts[i].value + "」。")
                    bPass = false
                    break
                }else{
                    kvStr[key] = theCheckboxValue
                }
            }else if(theFieldTypes[i].value == "5"){
                // 若是select
                var theFieldValue = fieldElement.value
                if(theFieldValue == "~~OTHER"){
                    theFieldValue = "其他"
                }else if(theFieldValue.indexOf("~~OTHER") == 0){
                    theFieldValue = theFieldValue.substring(7, theFieldValue.length)
                }
                kvStr[key] = theFieldValue
            }else if(theFieldTypes[i].value == "6"){
                if(fieldElement){
                    kvStr[key] = fieldElement.value
                }else{
                    var theRadios = dialogModal.querySelectorAll("[name='" + theFieldNames[i].value + "']")
                    var theRadioValue = ""
                    for(var j = 0; j < theRadios.length; j++){
                        if(theRadios[j].checked)
                            theRadioValue = theRadios[j].value
                    }
                    kvStr[key] = theRadioValue
                }
            }else if(theFieldTypes[i].value == "8"){
                // 標準版 檔案上傳
                if(theFieldRequires[i].value == "1" && !divAttachment.hasChildNodes()){
                    sweetAlertTipShow("「問題" + theFieldSorts[i].value + "」請上傳檔案。")
                    bPass = false
                    break
                }else{
                    var fileImages = dialogModal.querySelectorAll("[name='fileImages" + theFieldSorts[i].value + "']")
                    var realImages = dialogModal.querySelectorAll("[name='realImages" + theFieldSorts[i].value + "']")
                    var attachments = ""
                    if(fileImages.length > 0){
                        for(var f = 0; f < fileImages.length; f++){
                            attachments += ",<file name=\"" + fileImages[f].value + "\" realname=\"" + realImages[f].value + "\" />"
                        }
                        attachments = attachments.substring(1)
                    }
                    kvStr[key] = attachments
                }
            }
        }
    }
    if(bPass){
        dialogHide()
        $.blockUI({
            message: `<div class='text-center fs-5 mb-3'>送出中...請稍後</div>
                    <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden"></span>
                </div>`,
            css: {
                padding: '1rem',
                border: '0',
                'border-radius': '.5rem',
                'box-shadow': '0 .125rem .25rem rgba(0, 0, 0, .075)',
            },
            overlayCSS: {
                backgroundColor: 'rgb(0 0 0 / 80%)',
            },
        })
        kvStr["questionaryDn"] = dn
        kvStr["type"] = type
        var url = "questionaryInput.do"
        if(userId){
            kvStr["userId"] = userId
            kvStr["random"] = random ? random : 0
            url = "questionaryResultMdy.do"
        }

        dojo.xhrPost({
            url: url,
            content: kvStr,
            handleAs: "json",
            load: function(response, ioArgs){
                if(location.href.indexOf("cloudPortal.do") !== -1){
                    $.unblockUI()
                    sweetAlertTipShow('送出成功').then((result) => {
                        if(result.isConfirmed){
                            if($('body').find('#resultTable').length > 0){
								if(dijit.byId("divQuestionaryContent")){
									// 20250919 可能填鏈結問卷，refresh刷新就好
									dijit.byId("divQuestionaryContent").refresh();
								} else{
									questionaryResult(dn)
								}
                            }
                        }
                    })
                }else if(location.href.indexOf('loginFromQues.do') !== -1){
                    $.unblockUI()
                    sweetAlertTipShow('送出成功').then(() => {
                        location.reload()
                    })
                }
            }
        })
    }
}

/**
 * 上傳問題
 */
function buildQuestionAry(dn = ''){
    let questionAry = []
    let errorMsg = ''
    let scoreQa = document.getElementById("scoreQa");
	let isTestMode = false;
	if(scoreQa)
		isTestMode = scoreQa==='1';
    $('body').find('.questionCard').each((index, value) => {
        let type = $(value).find('.typeSelect').eq(0).val()
        let questionJson = {}
        //addQuestionBank
        //shareQuestion
        switch(type){
            case '1': {
                let fieldName = $(value).find('.questionTitle').eq(0).val().trim()
                let fieldPreview = $(value).find('.textValue').eq(0).val().trim()
                let textLength = $(value).find('.textLimit').eq(0).val().trim()
                const answerField = $(value).find('.textValueAnswer').eq(0).val().trim()
                let required = false
                let addQuestionBank = false
                let shareQuestion = false
                $(value).find('.otherOption').each(function(){
                    if($(this).attr('id').indexOf('must-') !== -1){
                        required = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('question-') !== -1){
                        addQuestionBank = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('permission-') !== -1){
                        shareQuestion = $(this).is(':checked')
                    }
                })
                if(fieldName === '')errorMsg += '問題' +(index + 1) + '請輸入題目<br/>'
                questionJson = {
                    "fieldName": fieldName,
                    "fieldType": "1",
                    "fieldPreview": fieldPreview,
                    "textLength": textLength,
                    "votes": "",
                    "votesMin": "",
                    "fieldRequire": required ? "1" : "",
                    "fieldDn": $(value).data('fielddn'),
                    "addQuestionBank": addQuestionBank ? "yes" : null,
                    "shareQuestion": shareQuestion ? "yes" : null,
                    "answerField": [answerField],
                    "score": "",
                    "fieldSort": "" + index,
                }
                questionAry.push(questionJson)
                break
            }
            case '2': {
                let fieldName = $(value).find('.questionTitle').eq(0).val().trim()
                let fieldPreview = $(value).find('.textValue').eq(0).val().trim()
                let textLength = $(value).find('.textLimit').eq(0).val().trim()
                const answerField = $(value).find('.textValueAnswer').eq(0).val().trim()
                let required = false
                let addQuestionBank = false
                let shareQuestion = false
                $(value).find('.otherOption').each(function(){
                    if($(this).attr('id').indexOf('must-') !== -1){
                        required = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('question-') !== -1){
                        addQuestionBank = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('permission-') !== -1){
                        shareQuestion = $(this).is(':checked')
                    }
                })
                if(fieldName === '')errorMsg += '問題' +(index + 1) + '請輸入題目<br/>'
                if(errorMsg !== '')break
                questionJson = {
                    "fieldName": fieldName,
                    "fieldType": "2",
                    "fieldPreview": fieldPreview,
                    "textLength": textLength,
                    "votes": "",
                    "votesMin": "",
                    "fieldRequire": required ? "1" : "",
                    "fieldDn": $(value).data('fielddn'),
                    "addQuestionBank": addQuestionBank ? "yes" : null,
                    "shareQuestion": shareQuestion ? "yes" : null,
                    "answerField": [answerField],
                    "score": "",
                    "fieldSort": "" + index,
                }
                questionAry.push(questionJson)
                break
            }
            case '3': {
                let fieldName = $(value).find('.questionTitle').eq(0).val().trim()
                let required = false
                let optionOther = false
                let emptyOption = false
                let optionAry = []
                let addQuestionBank = false
                let shareQuestion = false
                const answerField = []
                let score = ''
                let qaAnswer = false;	//測驗判斷是否設定答案
                if($(value).find('.answer-score').length > 0){
                    score = $(value).find('.answer-score').eq(0).find('input[type="number"]').eq(0).val().trim()
                }
                $(value).find('.questionMain').each(function(){
                    if($(this).find('.answerCheckArea').eq(0).find('.form-check-input').eq(0).is(':checked')){
                        answerField.push($(this).find('.optionInput').eq(0).val().trim() + $(this).find('.optionInput').eq(0).data('imageurl'))
                    }
                })
                $(value).find('.otherOption').each(function(){
                    if($(this).attr('id').indexOf('must-') !== -1){
                        required = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('other-') !== -1){
                        optionOther = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('question-') !== -1){
                        addQuestionBank = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('permission-') !== -1){
                        shareQuestion = $(this).is(':checked')
                    }
                })
                $(value).find('.optionInput').each(function(){
                    if($(this).val().trim() === '其他'){
                        return
                    }else if($(this).val().trim() === ''){
                        emptyOption = true
                        return false
                    }else{
                        optionAry.push($(this).val().trim() + $(this).data('imageurl'))
                    }
                })
                $(value).find('.answerCheckArea').each(function(){
					if(this.querySelector("input").checked)
						qaAnswer = true;
				})
				if($(value).find('.answerCheckArea').length==0)
					qaAnswer = true;
                if(fieldName === '')errorMsg += '問題' +(index + 1) + '請輸入題目<br/>'
                if(emptyOption)errorMsg += '問題' +(index + 1) + ': 選項不得有空<br/>'
                if(isTestMode && !qaAnswer)errorMsg += '問題' +(index + 1) + ': 請選擇正確答案<br/>'
                if(errorMsg !== '')break
                questionJson = {
                    "fieldName": fieldName,
                    "fieldType": "3",
                    "answerPreview": optionAry,
                    "textLength": "255",
                    "optionOther": optionOther ? "1" : "",
                    "votes": "",
                    "votesMin": "",
                    "fieldRequire": required ? "1" : "",
                    "fieldDn": $(value).data('fielddn'),
                    "addQuestionBank": addQuestionBank ? "yes" : null,
                    "shareQuestion": shareQuestion ? "yes" : null,
                    "answerField": answerField,
                    "score": score,
                    "fieldSort": "" + index,
                }
                questionAry.push(questionJson)
                break
            }
            case '4': {
                let fieldName = $(value).find('.questionTitle').eq(0).val().trim()
                let required = false
                let optionOther = false
                let optionAry = []
                let addQuestionBank = false
                let shareQuestion = false
                let emptyOption = false
                let maxInput = $(value).find('.maxInput').val().trim() !== '' ? parseInt($(value).find('.maxInput').val().trim()): 0
                let minInput = $(value).find('.minInput').val().trim() !== '' ? parseInt($(value).find('.minInput').val().trim()): 0
                let optionInputCount = $(value).find('.optionInput').length
                let qaAnswer = false;	//測驗判斷是否設定答案
                const answerField = []
                let score = ''
                if($(value).find('.answer-score').length > 0){
                    score = $(value).find('.answer-score').eq(0).find('input[type="number"]').eq(0).val().trim()
                }
                $(value).find('.questionMain').each(function(){
                    if($(this).find('.answerCheckArea').eq(0).find('.form-check-input').eq(0).is(':checked')){
                        answerField.push($(this).find('.optionInput').val().trim() + $(this).find('.optionInput').eq(0).data('imageurl'))
                    }
                })
                $(value).find('.otherOption').each(function(){
                    if($(this).attr('id').indexOf('must-') !== -1){
                        required = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('other-') !== -1){
                        optionOther = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('question-') !== -1){
                        addQuestionBank = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('permission-') !== -1){
                        shareQuestion = $(this).is(':checked')
                    }
                })
                $(value).find('.optionInput').each(function(){
                    if($(this).val().trim() === '其他'){
                        return
                    }else if($(this).val().trim() === ''){
                        emptyOption = true
                        return false
                    }else{
                        optionAry.push($(this).val().trim() + $(this).data('imageurl'))
                    }
                })
                 $(value).find('.answerCheckArea').each(function(){
					if(this.querySelector("input").checked)
						qaAnswer = true;
				})
                if(fieldName === '')errorMsg += '問題' +(index + 1) + '請輸入題目<br/>'
                if(emptyOption)errorMsg += '問題' +(index + 1) + ': 選項不得有空<br/>'
                if(maxInput < 0 || maxInput > optionInputCount)errorMsg += '問題' +(index + 1) + ': 上限請輸入正確的數字<br/>'
                if(minInput < 0 || minInput > optionInputCount)errorMsg += '問題' +(index + 1) + ': 下限請輸入正確的數字<br/>'
                if(minInput > maxInput)errorMsg += '問題' +(index + 1) + ': 下限必須小於上限，上限必須大於下限<br/>'
                 if(isTestMode && !qaAnswer)errorMsg += '問題' +(index + 1) + ': 請選擇正確答案<br/>'
                if(errorMsg !== '')break
                questionJson = {
                    "fieldName": fieldName,
                    "fieldType": "4",
                    "answerPreview": optionAry,
                    "textLength": "255",
                    "optionOther": optionOther ? "1" : "",
                    "votesLimit": maxInput !== 0 ? "on" : "",//只要設定上限就會出現這個
                    "votes": maxInput !== 0 ? maxInput : "",//上限
                    "votesMinChk": minInput !== 0 ? "on" : "",//只要設定下限就會出現這個
                    "votesMin": minInput !== 0 ? minInput : "",//下限
                    "fieldRequire": required ? "1" : "",
                    "fieldDn": $(value).data('fielddn'),
                    "addQuestionBank": addQuestionBank ? "yes" : null,
                    "shareQuestion": shareQuestion ? "yes" : null,
                    "answerField": answerField,
                    "score": score,
                    "fieldSort": "" + index,
                }
                questionAry.push(questionJson)
                break
            }
            case '5': {
                let fieldName = $(value).find('.questionTitle').eq(0).val().trim()
                let required = false
                let optionOther = false
                let addQuestionBank = false
                let shareQuestion = false
                let qaAnswer = false;	//測驗判斷是否設定答案
                const answerField = []
                let score = $(value).find('.answer-score').eq(0).find('input[type="number"]').val().trim()
                $(value).find('.questionMain').each(function(){
                    if($(this).find('.answerCheckArea').eq(0).find('.form-check-input').eq(0).is(':checked')){
                        answerField.push($(this).find('.optionInput').val().trim())
                    }
                })
                $(value).find('.otherOption').each(function(){
                    if($(this).attr('id').indexOf('must-') !== -1){
                        required = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('other-') !== -1){
                        optionOther = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('question-') !== -1){
                        addQuestionBank = $(this).is(':checked')
                    }
                    if($(this).attr('id').indexOf('permission-') !== -1){
                        shareQuestion = $(this).is(':checked')
                    }
                })
                let selectOptionAry = []
                let emptyOption = false
                $(value).find('.selectNumber').each(function(){
                    if($(this).next().val().trim() === '其他'){
                        return
                    }else if($(this).next().val().trim() === ''){
                        emptyOption = true
                        return false
                    }
                    selectOptionAry.push($(this).next().val().trim())
                })
                 $(value).find('.answerCheckArea').each(function(){
					if(this.querySelector("input").checked)
						qaAnswer = true;
				})
                if(fieldName === '')errorMsg += '問題' +(index + 1) + ': 請輸入題目<br/>'
                if(emptyOption)errorMsg += '問題' +(index + 1) + ': 選項不得有空<br/>'
                 if(isTestMode && !qaAnswer)errorMsg += '問題' +(index + 1) + ': 請選擇正確答案<br/>'
                if(errorMsg !== '')break

                questionJson = {
                    "fieldName": fieldName,
                    "fieldType": "5",
                    "fieldPreview": "",
                    "textLength": "255",
                    "answerPreview": selectOptionAry,
                    "optionOther": optionOther ? "1" : "",
                    "votes": "",
                    "votesMin": "",
                    "fieldRequire": required ? "1" : "",
                    "fieldDn": $(value).data('fielddn'),
                    "addQuestionBank": addQuestionBank ? "yes" : null,
                    "shareQuestion": shareQuestion ? "yes" : null,
                    "answerField": answerField,
                    "score": score,
                    "fieldSort": "" + index,
                }
                questionAry.push(questionJson)
                break
            }
            default:
                break
        }
    })
    if(errorMsg !== ''){
        sweetAlertTipShow('', {
            html: errorMsg
        })
        return ''
    }

    return questionAry
}

/**
 * 組合連結問卷上傳的附件
 */
function buildLinkAry(dn){
    let promiseAry = []
    $('#linkArea').find('.newLinkQuestion').each(function(){
        let linkDn = $(this).data('dn')
        promiseAry.push(
            function uploadQuestionLink(){
                return new Promise((resolve, reject) => {
                    $.post('questionaryLink.do', {
                        dn: dn,
                        linkDn: linkDn
                    }, (result) => {
                        resolve(result)
                    })
                })
            }
        )
    })

    return promiseAry
}

/**
 * 上傳問卷的附件
 */
function buildAttachmentAry(dn){
    //var files = document.getElementById("filename").files
    const dropArea = document.getElementById('questionAttachment')
    let files = dropArea.files
    let promiseAry = []
    for(var i = 0; i < files.length; i++){
        let fd = new FormData()
        fd.append('file', files[i])
        promiseAry.push(
            function uploadAttachment(){
                return new Promise((resolve, reject) => {
                    var xhr = new XMLHttpRequest()
                    //xhr.upload.addEventListener("progress", uploadProgress, false);
                    xhr.addEventListener("load", (result) => {
                        eval(result.target.responseText.replace(/<script.*?>|<\/script>/ig, ""))
                    })
                    //xhr.addEventListener("error", uploadFailed);
                    //xhr.addEventListener("abort", uploadCanceled);
                    xhr.open("POST", "questionaryUpload.do?uploadQuota=10&param=" + dn)
                    xhr.send(fd)
                })
            }
        )
    }

    return promiseAry
}

/** 
 * 因後端程式若是使用promise.all會全部同時執行，後端會出錯，
 * 所以重寫一個會一個一個執行異步函數，然後全部執行完以後返回promise
*/
function executeSequentially(promises){
    return promises.reduce((acc, curr) => {
        /**
         * 後端java是用System.currentTimeMillis()來生成ldap的ID，但是:
         * 
         * 如果 System.currentTimeMillis()在非常短的時間內被多次調用，那麼可能得到相同的結果。
         * 這是因為 System.currentTimeMillis()的精度受限於操作系統時鐘更新的頻率。
         * 在一些操作系統上，時鐘的更新頻率可能較低，導致多次調用 System.currentTimeMillis()得到相同的毫秒值。
         * by chat-gpt
         * 
         * 因為新版這樣一個一個送出的做法會在短時間送出請求，造成ldap的ID重複。
         * 加上不知道後端的這個時間戳改掉會不會影響什麼，所以做法就是延遲0.3秒後再送出下一個請求
         */
        return acc.then(() => delay(300)).then(curr)
    }, Promise.resolve())
}

/**
 * 延遲操作
 */
function delay(ms){
    return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 驗證表單
 */
function checkQuestionFrom(jsonForm, status){
    //formName 名稱
    //formSite 地點
    //formDesc 內容
    //telNo 電話
    let errorMsg = ''
    if(jsonForm.formName === ''){
        errorMsg += '請輸入「名稱」<br>'
    }
    if(jsonForm.formSite === ''){
        errorMsg += '請輸入「地點」<br>'
    }
    if(jsonForm.formDesc === ''){
        errorMsg += '請輸入「內容」<br>'
    }
    if(jsonForm.telNo === ''){
        errorMsg += '請輸入「電話」<br>'
    }
    if(status === 'publish' && $('#questionMemberArea').find('input[type="hidden"]').length === 0){
        errorMsg += '請至少選擇一個「發布對象」<br>'
    }
    if(status === 'publish' && $('#questionArea').html().trim() === ''){
        errorMsg += '請至少設定一個「問題」<br>'
    }

    return errorMsg
}

/**
 * 新增題目
 */
function addNewQuestion(type = '2', from = '', obj, event){
    if(event){
        event.preventDefault();
        event.stopPropagation();
    }
    if(from === 'group'){
        const groupQuestionListArea = obj.closest('.groupCard').querySelectorAll('.groupQuestionListArea')[0];
        groupQuestionListArea.querySelectorAll('.noQuestion').forEach((item) => {
            item.remove();
        })
        const newQuestionHtml = defaultQuestionCardHtml(null, type);

        Sortable.create(groupQuestionListArea, {
            animation: 150,
            dragClass: 'my-handle'
        });
        groupQuestionListArea.insertAdjacentHTML('beforeend', newQuestionHtml);
        return;
    }
    let questionCardHtml = defaultQuestionCardHtml(null, type);
    $('#questionArea').find('.noQuestion').remove();
    $('#questionArea').append(questionCardHtml);
    groupAdjustment();
}

/**
 * 新增題組
 */
function addQuestionGroup(action = "new"){
    const questionGroupArea = document.querySelector("#questionGroupArea")
    if(action === 'del'){
        if(!questionGroupArea.classList.contains('d-none')){
            questionGroupArea.classList.add('d-none')
        }
    }else{
        if(questionGroupArea.classList.contains('d-none')){
            questionGroupArea.classList.remove('d-none')
            const groupInput = document.querySelector('#questionGroupName')
            groupInput.value = ''
            groupInput.focus()
        }
    }
}

/**
 * 確定新增題組和編輯的題組顯示
 */
function saveQuestionGroup(groupAry = null){
    //編輯時顯示已有題組
    if(groupAry){
        if(groupAry.length == 0)return
        let newGroupHtml = ''
        for(const group of groupAry){
            newGroupHtml += generateGroupHtml(group.bean.dn, group.svfieldname)
        }
        const questionGroupRealArea = document.querySelector('#questionGroupRealArea')
        questionGroupRealArea.insertAdjacentHTML("afterbegin", newGroupHtml)
        const questionGroupArea = document.querySelector("#questionGroupArea")
        questionGroupArea.classList.add('d-none')
        groupAdjustment()
        return
    }
    //新增題組
    const groupName = document.querySelector('#questionGroupName').value.trim()
    if(groupName === ''){
        sweetAlertTipShow('請輸入題組名稱')
        return
    }
    const questionGroupRealArea = document.querySelector('#questionGroupRealArea')
    let newGroupHtml = generateGroupHtml('', groupName)
    questionGroupRealArea.insertAdjacentHTML("afterbegin", newGroupHtml)
    const questionGroupArea = document.querySelector("#questionGroupArea")
    questionGroupArea.classList.add('d-none')
    groupAdjustment()
}

//產生題組問題卡片HTML
function generateGroupHtml(dn = '', groupName = ''){
    const uuid = generateHtmlId()
    const groupid = generateHtmlId()
    const newGroupHtml = `
        <div class="theme-group mx-3 mb-2 groupCard" data-groupid="${groupid}" data-dn="${dn}">
            <div class="theme-name my-1">
                <button class="btn btn-sm collapse-arrow" type="button" data-bs-toggle="collapse" data-bs-target="#${uuid}">
                </button>
                <div class="me-2 groupName" contenteditable>${groupName}</div>
                <div class="ms-auto">
                    <a class="tb px-1 shadow-sm" title="新增" href="javascript:void(0);" role="button" onclick="addNewQuestion('${questionType}','group',this,event)">
                        <i class="bi bi-plus-lg align-middle"></i>
                    </a>
                    <a class="tb px-1 shadow-sm" role="button" title="刪除" href="javascript:void(0);" 
                    onclick="delGroup(this,'${groupName}','${dn}')">
                        <span class="si-16 m-0 drive-icon-delete"></span>
                    </a>
                </div>
            </div>
            <div class="collapse show groupQuestionListArea" id="${uuid}">
                <div class="text-danger text-center noQuestion fs-4">
                    題組內尚無題目
                </div>
            </div>
        </div>`

    return newGroupHtml
}

/**
 * 刪除題組
 */
function delGroup(obj, name = '', dn){
    removeSweetAlertShow('', {
        title: '確定要刪除' + name + '嗎？',
        text: '刪除後無法復原',
    }).then((result) => {
        if(result.isConfirmed){
            if(dn){
                dojo.xhrPost({
                    url: "questionGroupDel.do",
                    content: { dn },
                    load: function(response, ioArgs){
                    }
                })
            }
            obj.closest('.groupCard').remove()
            groupAdjustment()
        }
    })
}

//新增/刪除，題組/問題後的跳題選項調整
function groupAdjustment(){
    //題組跳題處理
    document.querySelectorAll('.groupCard').forEach((father) => {
        const jumpOptionHtml = setJumpOption('group', father)
        const hasJumpHtml = `<div class="d-inline-block">
                <span>跳題題組設定: </span>
                <div class="d-inline-block">
                    <select class="form-select form-select-g jumpSet">
                        ${jumpOptionHtml}
                    <select>
                </div>
            </div>`
        father.querySelectorAll('.jumpParent').forEach((item) => {
            item.removeChild(item.lastElementChild)
            item.insertAdjacentHTML('beforeend', hasJumpHtml)
        })
    })
    //一般問題跳題處理
    document.querySelector('#questionArea').querySelectorAll('.questionCard').forEach((father) => {
        const jumpOptionHtml = setJumpOption('question', father)
        const hasJumpHtml = `<div class="d-inline-block">
                <span>跳題題組設定: </span>
                <div class="d-inline-block">
                    <select class="form-select form-select-g jumpSet">
                        ${jumpOptionHtml}
                    <select>
                </div>
            </div>`
        father.querySelectorAll('.jumpParent').forEach((item) => {
            item.removeChild(item.lastElementChild)
            item.insertAdjacentHTML('beforeend', hasJumpHtml)
        })
    })
}

//動態調整當前的跳題選項
function setJumpOption(type = 'group', obj = null){
    let optionHtml = '<option value="">不設定</option>'
    if(type === 'group'){
        //題組跳題可以跳到別人的題組(不包刮自己)，和外面的問題
        document.querySelectorAll('.groupCard').forEach((item) => {
            if(obj !== item){
                const groupName = item.querySelectorAll('.groupName')[0].innerHTML.trim()
                optionHtml += `<option value="${item.dataset?.groupid}">題組: ${groupName}</option>`
            }
        })
        document.querySelector('#questionArea').querySelectorAll('.questionCard').forEach((item, index) => {
            const currentIndex = (index + 1) + ''
            const qid = item.dataset?.qid
            optionHtml += `<option value="question-${qid}">
                    問題: ${currentIndex.padStart(2, '0')}
            </option>`
        })
    }else{
        //問題跳題可以跳題組、自己以外的問題
        document.querySelectorAll('.groupCard').forEach((item) => {
            const groupName = item.querySelectorAll('.groupName')[0].innerHTML.trim()
            optionHtml += `<option value="${item.dataset?.groupid}">
                題組: ${groupName}
                </option>`
        })
        document.querySelector('#questionArea').querySelectorAll('.questionCard').forEach((item, index) => {
            if(item !== obj){
                const currentIndex = (index + 1) + ''
                const qid = item.dataset?.qid
                optionHtml += `<option value="question-${qid}">
                    問題: ${currentIndex.padStart(2, '0')}
                </option>`
            }
        })
    }

    return optionHtml
}



/**
 * 新增選項
 */
function addNewOption(obj, other = false){
    const scoreQaVal = document.querySelector('#scoreQa')?.value || '0';
    const scoreQaValShow = scoreQaVal === '1' ? '' : 'd-none';
    //題目是否是在題組裡
    const hasInGroup = $(obj).parents('.groupCard').length > 0 ? true : false;
    //是否有跳題
    let hasJump = document.querySelectorAll('.hasJump').length > 0 ? true : false;
    //在題組裡的問題不用跳題
    hasInGroup ? hasJump = false : hasJump;
    const jumpOptionHtml = generateJumpOptionHtml(obj);
    //跳題選項的下拉選單(只有單選可以設定跳題)
    const hasJumpHtml = `<div class="d-inline-block"><span>跳題題組設定: </span><div class="d-inline-block"><select class="form-select form-select-g jumpSet"}>${jumpOptionHtml}<select></div></div>`;
    let newOptionHtml = '';
    let typSelect = $(obj).parents('.questionCard').eq(0).find('.typeSelect').eq(0).val();
    let showType = '';
    if(typSelect === '3')showType = 'radio';
    if(typSelect === '4')showType = 'checkbox';
    if(typSelect === '5')showType = 'select';
    const inputName = $(obj).parents('.questionCard').eq(0).find('.questionMain').eq(0).find("[name$='-" + showType + "']").attr('name');
    if(other){
        //新增移除其他選項
        if(!$(obj).is(':checked')){
            if($(obj).parents('.questionCard').eq(0).find('.questionMain').length <= 2){
                sweetAlertTipShow('選項最少需要2個');
                $(obj).prop('checked', true);
                return;
            }
            $(obj).parents('.questionCard').eq(0).find('.questionListArea').eq(0).find('.otherQuestion').eq(0).parent().remove();
            return;
        }else{
            if(typSelect === '5'){;
                let questionNumber = $(obj).parents('.questionCard').eq(0).find('.questionMain').length + 1;
                newOptionHtml += `
                <div class="d-flex align-items-center mb-2 answer-checked py-1">
                    <div class="d-flex align-items-center otherQuestion questionMain w-100">
                        <div class="w-50">
                            <div class="input-group">
                                <span class="input-group-text selectNumber">${questionNumber}</span>
                                <input type="text" disabled class="form-control form-control-g" value="其他" placeholder="輸入選項" aria-label="" aria-describedby="">
                            </div>
                        </div>
                        <div class="d-flex form-check flex-fill justify-content-end pe-2 answerCheckArea ${scoreQaValShow}">
                            <input class="form-check-input form-check-input-g qaAnswer" type="radio" name="${inputName}" id="" value="">
                        </div>
                    </div>
                </div>`
            }else{
                newOptionHtml += `
                <div class="d-flex align-items-center mb-2 answer-checked py-1">
                    <div class="d-flex align-items-center otherQuestion questionMain w-100">
                        <div class="w-50">
                            <div class="input-group me-2">
                                <input type="text" class="form-control form-control-g" disabled placeholder="其他" value='其他'/>
                            </div>
                        </div>
                    </div>
                </div>`
            }
        }
    }else{
        //新增選項
        if(typSelect === '5'){
            let questionNumber = $(obj).parents('.questionCard').eq(0).find('.questionMain').length + 1
            newOptionHtml += `
                <div class="d-flex align-items-center mb-2 answer-checked py-1">
                    <div class="d-flex align-items-center questionMain w-100">
                        <div class="w-50">
                            <div class="input-group">
                                <span class="input-group-text selectNumber">${questionNumber}</span>
                                <input type="text" class="form-control form-control-g optionInput" placeholder="輸入選項" aria-label="" aria-describedby="">
                            </div>
                        </div>
                        <div class="ms-1 flex-fill">
                            <button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>
                        </div>
                        <div class="form-check answerCheckArea ${scoreQaValShow}">
                            <input class="form-check-input form-check-input-g qaAnswer" type="radio" name="${inputName}" id="" value=""/>
                        </div>
                    </div>
                </div>`
        }else{
            newOptionHtml += `
            <div class="mb-2 answer-checked py-1">
				<div class="d-flex align-items-center questionMain w-100">
		            <div class="w-50">
		                <div class="input-group me-2">
		                    <input type="text" class="form-control form-control-g optionInput" data-imageurl='' id="" placeholder="輸入選項" />
		                    <a href="javascript:void(0);" class="icon-photo" title="上傳照片" onclick="$(this).next().click()"></a>
		                    <input type='file' class='optionFile d-none' onchange='optionImgPreview(event,this)' accept="image/*" />
		                </div>
		            </div>
		            <div class="ms-1 flex-fill ${typSelect === '3' && hasJump ? `jumpParent` : ``}">
		            	<button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>
                        ${typSelect === '3' && hasJump ? hasJumpHtml : ``}
                    </div>
                    <div class="form-check answerCheckArea ${scoreQaValShow}">
		                <input class="form-check-input form-check-input-g qaAnswer" ${showType !== '' ? `type="${showType}"` : ``} 
		                 name="${inputName}" id="" value=""/>
		            </div>
		        </div>
		        <div class="d-flex flex-wrap mx-4 optionPic mt-2 d-none">
	                <div class="icon-d-file-img">
	                    <div class="d-file-area-img">
	                        <a href="javascript:void(0);" class="my-lightbox-toggle">
	                            <img src="" class="img-fluid">
	                        </a>
	                    </div>
	                    <div class="icon-d-file-ty d-flex align-items-center">
	                        <span class="text-ellipsis -webkit-text-ellipsis optionPicName"></span>
	                    </div>
	                    <div class="position-absolute top-0 end-0 m-2">
	                        <button class="btn btn-close" type='button' onclick="removeOptionFile(this)"></button>
	                    </div>
	                </div>
	            </div>
            </div>`
        }
    }
    let hasOther = $(obj).parents('.questionCard').eq(0).find('.questionListArea').eq(0).find('.otherQuestion').length > 0
    if(hasOther){
        $(obj).parents('.questionCard').eq(0).find('.questionListArea').eq(0).find('.otherQuestion').eq(0).parent().before(newOptionHtml)
    }else{
        $(obj).parents('.questionCard').eq(0).find('.questionListArea').eq(0).append(newOptionHtml)
    }
    selectChangeNumber($(obj).parents('.questionCard').eq(0))
}
/**
 * 移除問題選項
 */
function removeQuestion(obj){
    if($(obj).parents('.questionListArea').eq(0).find('.questionMain').length <= 2){
        sweetAlertTipShow('選項最少需要2個')
        return
    }
    let questionListArea = $(obj).parents('.questionListArea').eq(0)
    $(obj).parents('.questionMain').parent().remove()
    selectChangeNumber(questionListArea)
}

/**
 * 移除問卷附件
 */
function removeAttachment(index){
    const dropArea = document.getElementById('questionAttachment');
    const fileArray = Array.from(dropArea.files);
    const dataTransfer = new DataTransfer();
    fileArray.forEach((file, i) => {
        if(i !== index){
            dataTransfer.items.add(file);
        }
    })
    dropArea.files = dataTransfer.files;
    attachmentChange();
}

/**
 * 移除已選成員
 */
function removeQuestionMember(obj){
    $(obj).parents('.grey-box').eq(0).remove()
}

/**
 * 問卷的附件上傳處理
 */
async function attachmentChange(event = null){
    if(event !== null){
        event.preventDefault()
        event.stopPropagation()
    }

    const dropArea = document.getElementById('questionAttachment')
    let files = dropArea.files

    if(!checkQuota(files, 'title'))return

    let attachmentHtml = ''
    attachmentHtml += await editShowFile($('#questionaryDn').val(), 'html')
    let i = 0
    for(let file of files){
        let fileName = file.name.split('.').pop().toLowerCase()
        let isPic = false
        // 檢查檔案類型
        for(const type in FILETYPES){
            if(FILETYPES[type].includes(fileName)){
                if(type === 'file-catalogy-04'){
                    isPic = true
                    break
                }
            }
        }

        if(isPic){
            attachmentHtml += await(async function(){
                const imgSrc = await new Promise(resolve => {
                    const reader = new FileReader()
                    reader.readAsDataURL(file)
                    reader.addEventListener('load', () => {
                        resolve(reader.result)
                    })
                })
                return `<div class="icon-d-file d-flex align-items-center">
					        <div class="flex-shrink-0">
					        	<img class='si' src="${imgSrc}"/>
					        </div>
					        <div class="icon-d-file-t flex-grow-1">
					            <p class="m-0">${file.name}</p>
					            <small class="text-muted">${(file.size / 1024).toFixed(2)}KB</small>
					        </div>
					        <div class="flex-shrink-0">
					            <button class="btn-close btn-close-rounded" type='button' onclick="removeAttachment(${i})"></button>
					        </div>
					    </div>`
            })()
        }else{
            attachmentHtml += `<div class="icon-d-file d-flex align-items-center">
			        <div class="flex-shrink-0">
			            <span class="si ${getFileTypeIconClass(file.name)}"></span>
			        </div>
			        <div class="icon-d-file-t flex-grow-1">
			            <p class="m-0">${file.name}</p>
			            <small class="text-muted">${(file.size / 1024).toFixed(2)}KB</small>
			        </div>
			        <div class="flex-shrink-0">
			            <button class="btn-close btn-close-rounded" type='button' onclick="removeAttachment(${i})"></button>
			        </div>
			    </div>`
        }
        i++
    }

    $('#attachmentPreviewArea').html(attachmentHtml)
}

/**
 * 動態產生跳題選項
 */
function generateJumpOptionHtml(obj = null){
    const hasJump = document.querySelectorAll('.hasJump').length > 0 ? true : false
    if(!hasJump)return ''
    //判斷是不是在群組裡，群組裡的問題要可以跳題到外面的問題
    const parentGroupCard = obj ? obj.closest('.groupCard'): null
    let jumpOptionHtml = `<option value="" selected>不設定</option>`
    document.querySelector('#questionGroupRealArea').querySelectorAll('.groupCard').forEach(item => {
        const currentGroupid = item.dataset?.groupid || ''
        const currentGroupName = item.querySelectorAll('.groupName')[0].innerHTML
        //在題組裡的跳題不包含自己
        if(parentGroupCard !== item){
            jumpOptionHtml += `<option value="${currentGroupid}">題組: ${currentGroupName}</option>`
        }else{
            //在題組裡的跳題要可以跳到外面的問題
            let questionOption = ``
            document.querySelector('#questionArea').querySelectorAll('.questionCard').forEach((item2, index) => {
                const realIndex = (index + 1) + ''
                const currentQid = item2.dataset?.qid
                questionOption += `<option value="question-${currentQid}">問題: ${realIndex.padStart('2', 0)}</option>`
            })
            jumpOptionHtml += questionOption
        }
    })
    //外面的問題要可以跳題到題組裡的問題、不包括自己的問題
    if(!parentGroupCard){
        let questionOption = ``
        document.querySelector('#questionArea').querySelectorAll('.questionCard').forEach((item, index) => {
            if(obj && item !== obj.closest('.questionCard')){
                const realIndex = (index + 1) + ''
                const currentQid = item.dataset?.qid
                questionOption += `<option value="question-${currentQid}">問題: ${realIndex.padStart('2', 0)}</option>`
            }
        })
        jumpOptionHtml += questionOption
    }

    return jumpOptionHtml
}

/**
 * 下拉選單切換題型
 */
function questionTypeChange(obj){
    const scoreQaVal = document.querySelector('#scoreQa')?.value || '0';
    const scoreQaValShow = scoreQaVal === '1' ? '' : 'd-none';
    //是否有跳題
    let hasJump = document.querySelectorAll('.hasJump').length > 0 ? true : false;
    const jumpOptionHtml = generateJumpOptionHtml(obj);
    //跳題選項的下拉選單(下拉選單沒有跳題設定)
    const hasJumpHtml = `<div class="d-inline-block"><span>跳題題組設定: </span><div class="d-inline-block"><select class="form-select form-select-g jumpSet">${jumpOptionHtml}<select></div></div>`;
    $(obj).parents('.questionListArea').eq(0).find('.questionMain').remove();
    const uuid = generateHtmlId();
    let type = $(obj).val();
    let newOptionHtml = '';
    let responseHtml = '';

    switch(type){
        case '1':
            newOptionHtml += `
			<div class="d-flex align-items-center mb-2 questionMain w-100">
	            <div class="w-50">
	                <div class="input-group mt-2">
	                    <input type="text" class="form-control form-control-g textValue" id=""/>
	                </div>
	            </div>
	        </div>
            <div class="d-flex align-items-center mb-2 questionMain w-100 textValueAnswerArea ${scoreQaValShow}">
	            <div class="w-50">
	                <div class="input-group mt-2">
	                    <input type="text" class="form-control form-control-g textValueAnswer" id=""
                        placeholder="請輸入答案，僅供紀錄答案，系統無法自動批改"/>
	                </div>
	            </div>
	        </div>`
            responseHtml += `
            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                <div class="d-inline m-1">
                    <div class="input-group">
                        <span class="input-group-text bg-white">字數上限</span>
                        <input type="number" class="form-control form-control-g textLimit" style="max-width: 100px;" placeholder="字數" value="255" aria-label="數字" aria-describedby="A1">
                    </div>
                </div>
            </div> `
            break;
        case '2':
            newOptionHtml += `
			<div class="d-flex align-items-center mb-2 questionMain w-100">
	            <div class="w-50">
	                <div class="input-group me-2">
	                	<textarea class="form-control form-control-g textValue" id=""></textarea>
	                </div>
	            </div>
	        </div>
            <div class="d-flex align-items-center mb-2 questionMain w-100 textValueAnswerArea ${scoreQaValShow}">
	            <div class="w-50">
	                <div class="input-group me-2">
	                	<textarea class="form-control form-control-g textValueAnswer" id=""
                        placeholder="請輸入答案，僅供紀錄答案，系統無法自動批改"></textarea>
	                </div>
	            </div>
	        </div>`
            responseHtml += `
            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                <div class="d-inline m-1">
                    <div class="input-group">
                        <span class="input-group-text bg-white">字數上限</span>
                        <input type="number" class="form-control form-control-g textLimit" style="max-width: 100px;" placeholder="字數" value="255" aria-label="數字" aria-describedby="A1">
                    </div>
                </div>
            </div> `
            break;
        case '3':
            newOptionHtml += `
            <div class="mb-2 answer-checked py-1">
                <div class="d-flex align-items-center questionMain w-100">
                    <div class="w-50">
                        <div class="input-group me-2">
                            <input type="text" class="form-control form-control-g optionInput" data-imageurl='' value='' placeholder="輸入選項" />
                            <a href="javascript:void(0);" class="icon-photo" title="上傳照片" onclick="$(this).next().click()"></a>
                            <input type='file' class='optionFile d-none' onchange='optionImgPreview(event,this)' accept="image/*" />
                        </div>
                    </div>
                    <div class="ms-1 flex-fill ${hasJump ? `jumpParent` : ``}">
                        <button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>
                        ${hasJump ? hasJumpHtml : ``}
                    </div>
                    <div class="form-check answerCheckArea ${scoreQaValShow}">
                        <input class="form-check-input form-check-input-g qaAnswer" type="radio" name="${uuid}-radio" id="" value="" />
                    </div>
                </div>
                <div class="d-flex flex-wrap mx-4 optionPic mt-2 d-none">
                    <div class="icon-d-file-img">
                        <div class="d-file-area-img">
                            <a href="javascript:void(0);" class="my-lightbox-toggle">
                                <img src="" class="img-fluid">
                            </a>
                        </div>
                        <div class="icon-d-file-ty d-flex align-items-center">
                            <span class="text-ellipsis -webkit-text-ellipsis optionPicName"></span>
                        </div>
                        <div class="position-absolute top-0 end-0 m-2">
                            <button class="btn btn-close" type='button' onclick="removeOptionFile(this)"></button>
                        </div>
                    </div>
                </div>
            </div>`
            responseHtml += `
            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                <div class="form-check form-check-inline m-sm-2 finalOther ${scoreQaVal === '1' ? `d-none` : ``}">
                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="other-${uuid}" value="" onchange="addNewOption(this,true)">
                    <label class="form-check-label" for="other-${uuid}">最後提供「其他」選項</label>
                </div>
                <div class="answer-score ${scoreQaValShow}">
                    <div class="input-group">
                        <span class="input-group-text">可獲得分數</span>
                        <input type="number" class="form-control form-control-g optionScore" placeholder="請輸入數字" step="1">
                    </div>
                </div>
            </div>`
            break;
        case '4':
            newOptionHtml += `
            <div class="mb-2 answer-checked py-1">
                <div class="d-flex align-items-center questionMain w-100">
                    <div class="w-50">
                        <div class="input-group me-2">
                            <input type="text" class="form-control form-control-g optionInput" data-imageurl='' value='' placeholder="輸入選項" />
                            <a href="javascript:void(0);" class="icon-photo" title="上傳照片" onclick='$(this).next().click()'></a>
                            <input type='file' class='optionFile d-none' onchange='optionImgPreview(event,this)' accept="image/*" />
                        </div>
                    </div>
                    <div class="ms-1 flex-fill">
                        <button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>
                    </div>
                    <div class="form-check answerCheckArea ${scoreQaValShow}">
                        <input class="form-check-input form-check-input-g qaAnswer" type="checkbox" name="${uuid}-checkbox" id="" value="" />
                    </div>
                </div>
                <div class="d-flex flex-wrap mx-4 optionPic mt-2 d-none">
                    <div class="icon-d-file-img">
                        <div class="d-file-area-img">
                            <a href="javascript:void(0);" class="my-lightbox-toggle">
                                <img src="" class="img-fluid">
                            </a>
                        </div>
                        <div class="icon-d-file-ty d-flex align-items-center">
                            <span class="text-ellipsis -webkit-text-ellipsis optionPicName"></span>
                        </div>
                        <div class="position-absolute top-0 end-0 m-2">
                            <button class="btn btn-close" type='button' onclick='removeOptionFile(this)'></button>
                        </div>
                    </div>
                </div>
            </div>`
            responseHtml += `
            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                <div class="d-inline m-1">
                    <div class="input-group">
                        <div class="d-none input-group-text">
                            <input class="form-check-input form-check-input-g mt-0" type="checkbox" value="" aria-label="Checkbox for following text input">
                        </div>
                        <span class="input-group-text bg-white">勾選數上限</span>
                        <input type="number" class="form-control form-control-g maxInput" value="0" min="0" style="max-width: 100px;" placeholder="上限" aria-label="數字" aria-describedby="A1">
                    </div>
                </div>
                <div class="d-inline m-1">
                    <div class="input-group">
                        <span class="input-group-text bg-white">勾選數下限</span>
                        <input type="number" class="form-control form-control-g minInput" value="0" min="0" style="max-width: 100px;" placeholder="下限" aria-label="數字" aria-describedby="A1">
                    </div>
                </div>
                <div class="form-check form-check-inline m-sm-2 multiOption finalOther ${scoreQaVal === '1' ? `d-none` : ``}">
                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="other-${uuid}" value="" onchange="addNewOption(this,true)">
                    <label class="form-check-label" for="other-${uuid}">最後提供「其他」選項</label>
                </div>
                <div class="answer-score ${scoreQaValShow}">
                    <div class="input-group">
                        <span class="input-group-text">可獲得分數</span>
                        <input type="number" class="form-control form-control-g optionScore" placeholder="請輸入數字" step="1">
                    </div>
                </div>
            </div>`
            break;
        case '5':
            newOptionHtml += `
            <div class="d-flex align-items-center mb-2 answer-checked py-1">
                <div class="d-flex align-items-center questionMain w-100">
                    <div class="w-50">
                        <div class="input-group">
                            <span class="input-group-text selectNumber">1</span>
                            <input type="text" class="form-control form-control-g optionInput" placeholder="輸入選項" aria-label="" aria-describedby="">
                        </div>
                    </div>
                    <div class="ms-1 flex-fill">
                        <button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>
                    </div>
                    <div class="form-check answerCheckArea ${scoreQaValShow}">
                        <input class="form-check-input form-check-input-g qaAnswer" type="radio"
                        name="${uuid}-select" id="" value="">
                    </div>
                </div>
            </div>
            <div class="d-flex align-items-center mb-2 answer-checked py-1">
                <div class="d-flex align-items-center questionMain w-100">
                    <div class="w-50">
                        <div class="input-group">
                            <span class="input-group-text selectNumber">2</span>
                            <input type="text" class="form-control form-control-g optionInput" placeholder="輸入選項" aria-label="" aria-describedby="">
                        </div>
                    </div>
                    <div class="ms-1 flex-fill">
                        <button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>
                    </div>
                    <div class="form-check answerCheckArea ${scoreQaValShow}">
                        <input class="form-check-input form-check-input-g" type="radio"
                        name="${uuid}-select" id="" value="">
                    </div>
                </div>
            </div>`
            responseHtml += `
            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                <div class="form-check form-check-inline m-sm-2 finalOther  ${scoreQaVal === '1' ? `d-none` : ``}">
                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="other-${uuid}" value="" onchange="addNewOption(this,true)">
                    <label class="form-check-label" for="other-${uuid}">最後提供「其他」選項</label>
                </div>
                <div class="answer-score ${scoreQaValShow}">
                    <div class="input-group">
                        <span class="input-group-text">可獲得分數</span>
                        <input type="number" class="form-control form-control-g optionScore" placeholder="請輸入數字" step="1">
                    </div>
                </div>
            </div>`
            break;
        default:
            break;
    }

    if(type === '3' || type === '4'){
        $(obj).parents('.questionCard').eq(0).find('.multiOption').removeClass('d-none');
        newOptionHtml += newOptionHtml
    }else if(type === '5'){
        $(obj).parents('.questionCard').eq(0).find('.multiOption').removeClass('d-none');
    }else{
        $(obj).parents('.questionCard').eq(0).find('.multiOption').addClass('d-none');
    }
    $(obj).parents('.questionListArea').eq(0).children('.answerTip').eq(0).nextAll().remove()
    $(obj).parents('.questionListArea').eq(0).append(newOptionHtml)
    $(obj).parents('.questionCard').eq(0).find('.responseZone').html(responseHtml)
}

/**
 * 下拉選單有數字，所以新增刪除都需要調整
 */
function selectChangeNumber(obj){
    if($(obj).find('.selectNumber').length === 0)return
    $(obj).find('.selectNumber').each((index, value) => {
        $(value).html((index + 1))
    })
}

/**
 * 複製問題
 */
function copyQuestion(obj){
    let questionContent = $(obj).parents('.questionCard').eq(0).html()
    let otherOptionIdAry = []
    const shortUuid = generateHtmlId()
    //複製不會連input value的值也一起複製，所以需要先保存再另外賦值
    let questionTitle = $(obj).parents('.questionCard').eq(0).find('.questionTitle').eq(0).val().trim()
    let maxInput = $(obj).parents('.questionCard').eq(0).find('.maxInput').eq(0).val()
    let minInput = $(obj).parents('.questionCard').eq(0).find('.minInput').eq(0).val()
    let typeSelect = $(obj).parents('.questionCard').eq(0).find('.typeSelect').eq(0).val()
    let textLimit = $(obj).parents('.questionCard').eq(0).find('.textLimit').eq(0).val()
    let textValue = $(obj).parents('.questionCard').eq(0).find('.textValue').eq(0).val()
    let optionScore = $(obj).parents('.questionCard').eq(0).find('.optionScore').eq(0).val()
    let otherOption = false
    let otherMust = false
    let optionInputAry = []
    $(obj).parents('.questionCard').eq(0).find('.otherOption').each(function(){
        if($(this).attr('id').indexOf('must-') !== -1){
            if($(this).is(':checked'))otherMust = true
        }else if($(this).attr('id').indexOf('other-') !== -1){
            if($(this).is(':checked'))otherOption = true
        }
    })
    if($(obj).parents('.questionCard').eq(0).find('.selectNumber').length > 0){
        $(obj).parents('.questionCard').eq(0).find('.selectNumber').each(function(){
            optionInputAry.push($(this).next().val().trim())
        })
    }else{
        $(obj).parents('.questionCard').eq(0).find('.optionInput').each(function(){
            optionInputAry.push($(this).val().trim())
        })
    }
    $(obj).parents('.questionCard').eq(0).find('.answerCheckArea ').each(function(){
        this.querySelector("input").name = shortUuid + "-radio";
    })
    //複製出來的問題會有重複id，變成for會是之前的，需要重新給他新的id
    $(obj).parents('.questionCard').eq(0).find('.otherOption').each(function(){
        otherOptionIdAry.push($(this).attr('id'))
    })
    
    for(let ohterOptionId of otherOptionIdAry){
        if(ohterOptionId.indexOf('other-') !== -1){
            questionContent = questionContent.replaceAll(ohterOptionId, 'other-' + shortUuid)
        }else if(ohterOptionId.indexOf('question-') !== -1){
            questionContent = questionContent.replaceAll(ohterOptionId, 'question-' + shortUuid)
        }else if(ohterOptionId.indexOf('permission-') !== -1){
            questionContent = questionContent.replaceAll(ohterOptionId, 'permission-' + shortUuid)
        }else if(ohterOptionId.indexOf('must-') !== -1){
            questionContent = questionContent.replaceAll(ohterOptionId, 'must-' + shortUuid)
        }else if(ohterOptionId.indexOf('response-') !== -1){
            questionContent = questionContent.replaceAll(ohterOptionId, 'response-' + shortUuid)
        }
    }
    questionContent = `
		<div class="bg-light initDrag rounded mx-3 mb-2 questionCard" data-qid="${shortUuid}" data-fielddn=''>
			${questionContent}
		</div>`
    questionContent = questionContent.replaceAll('answer-checked-true', '')
    //複製在最後一個
    //$('#questionArea').append(questionContent)
    //測試報告有要求複製不要在最後一個，要在當前元素的下方
    $(obj).parents('.questionCard').eq(0).after(questionContent)

    //將前面保存好的值賦給複製的題目
    //let cardLastCount = $('#questionArea').find('.questionCard').length - 1
    //找到當前複製元素的下方元素，並賦值
    let cardLastCount = $('#questionArea').children().index($(obj).parents('.questionCard').eq(0)) + 1
    $('#questionArea').find('.questionCard').eq(cardLastCount).find('.questionTitle').eq(0).val(questionTitle)
    $('#questionArea').find('.questionCard').eq(cardLastCount).find('.maxInput').eq(0).val(maxInput)
    $('#questionArea').find('.questionCard').eq(cardLastCount).find('.minInput').eq(0).val(minInput)
    $('#questionArea').find('.questionCard').eq(cardLastCount).find('.typeSelect').eq(0).val(typeSelect)
    $('#questionArea').find('.questionCard').eq(cardLastCount).find('.textLimit').eq(0).val(textLimit)
    $('#questionArea').find('.questionCard').eq(cardLastCount).find('.textValue').eq(0).val(textValue)
    $('#questionArea').find('.questionCard').eq(cardLastCount).find('.optionScore').eq(0).val(optionScore)
    $('#questionArea').find('.questionCard').eq(cardLastCount).find('.otherOption').each(function(){
        if($(this).attr('id').indexOf('must-') !== -1){
            if(otherMust)$(this).prop('checked', true)
        }else if($(this).attr('id').indexOf('other-') !== -1){
            if(otherOption)$(this).prop('checked', true)
        }
    })
    if($('#questionArea').find('.questionCard').eq(cardLastCount).find('.selectNumber').length > 0){
        for(let i = 0; i < optionInputAry.length; i++){
            $('#questionArea').find('.questionCard').eq(cardLastCount).find('.selectNumber').eq(i).next().val(optionInputAry[i])
        }
    }else{
        for(let i = 0; i < optionInputAry.length; i++){
            $('#questionArea').find('.questionCard').eq(cardLastCount).find('.optionInput').eq(i).val(optionInputAry[i])
        }
    }
}

/**
 * 移除大問題
 */
function deleteQuestion(obj, dn = ''){
    let questionTitle = $(obj).parents('.questionCard').eq(0).find('.questionTitle').eq(0).val().trim()
    if(questionTitle === ''){
        questionTitle = '問題'
    }
    removeSweetAlertShow(questionTitle).then(result => {
        if(result.isConfirmed){
            if($(obj).parents('.groupQuestionListArea').eq(0).find('.questionCard').length === 1){
                $(obj).parents('.groupQuestionListArea').eq(0).html(`
                    <div class="text-danger text-center noQuestion fs-4">
                    題組內尚無題目
                </div>`)
            }
            if($('#questionArea').html().trim() === ''){
                $('#questionArea').html(`<div class='mx-3 text-center text-danger my-2 fs-4 noQuestion'>
                        尚無題目，請點選「新增題目」
                    </div>`)
            }
            groupAdjustment()
            if(dn !== ''){
                const groupDn = obj.closest('.groupCard')? obj.closest('.groupCard').dataset.dn : ''
                if(groupDn){
                    ;(async() => {
                        await removeGroupQuestion(groupDn, dn)
                        $.get('questionaryFieldDel.do', { fieldDn: dn }, () => { })
                    })()
                }else{
                    $.get('questionaryFieldDel.do', { fieldDn: dn }, () => { })
                }
            }
            $(obj).parents('.questionCard').eq(0).remove()
        }
    })
}

/**
 * 主要問題圖片預覽
 */
function mainQuestionImgPreview(event, obj){
    event.preventDefault()
    event.stopPropagation()

    if(!checkQuota(obj.files, 'option')){
        sweetAlertTipShow('檔案大小超過2MB')
        return
    }
    const file = obj.files[0]

    if(file){

        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.addEventListener('load', () => {
            //previewCover.src = reader.result
            $(obj).parents('.questionListArea').eq(0).find('.questionPic').eq(0).removeClass('d-none').find('img').eq(0).attr('src', reader.result)
            $(obj).parents('.questionListArea').eq(0).find('.questionPic').eq(0).find('.questionPicName').eq(0).text(file.name)
        })
    }
}

/**
 * 問題選項圖片預覽
 */
function optionImgPreview(event, obj){
    event.preventDefault()
    event.stopPropagation()

    const file = obj.files[0]

    if(file){
        //此處作法是上傳後取得該網址，並預覽
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.addEventListener('load', () => {
            $(obj).parents('.questionMain').eq(0).next().removeClass('d-none').find('img').eq(0).attr('src', './images/loading2.gif')
            //上傳作業
            new Promise((resolve, reject) => {
                var xhr = new XMLHttpRequest()
                let fd = new FormData()
                fd.append('file', file)
                xhr.addEventListener("load", (result) => {
					//eval(result.target.responseText.replace(/<script.*?>|<\/script>/ig, ""));
					// 20250808 這邊只要取得預覽的<img>標籤，如果fileUploadView.jsp寫太多<img>標籤可能導致錯誤
					resolve(result.target.responseText);
                })
                xhr.open("POST", "optionPhotoUpload.do?uploadQuota=2&link=http://")
                xhr.send(fd)
            }).then(successMsg => {
				let imgTagRegex = /<img\b[^>\r\n]*?(>|\/>|><\/img>)/gi; // 全文比對所有 img 標籤
				let imgTags = successMsg.match(imgTagRegex)[0];
                let regex_src = /src=['"]([^'"]+)['"]/
	      		let optionImage = imgTags.match(regex_src)[1]
				console.log(imgTags);
	      		//預覽圖片
	      		$(obj).parents('.questionMain').eq(0).next().removeClass('d-none').find('img').eq(0).attr('src', reader.result)
	       		$(obj).parents('.questionMain').eq(0).next().find('img').eq(0).parent().attr('href', optionImage)
	    		$(obj).parents('.questionMain').eq(0).next().find('.optionPicName').eq(0).text(file.name)
	     		//用jquery data 會改變值，但顯示不會變，所以複製題目時會複製到空值，所以下面補用attr調整data
	    		$(obj).parents('.questionMain').eq(0).find('.optionInput').eq(0).data('imageurl', imgTags)
	   			$(obj).parents('.questionMain').eq(0).find('.optionInput').eq(0).attr('data-imageurl', imgTags)
            })
        })
    }
}

/**
 * 發布前預覽
 */
function questionaryPreview5(dn, type){
    let noticeAry = []
    $('body').find('.noticeInput').each(function(){
        if($(this).is(':checked'))noticeAry.push($(this).val())
    })

    dojoAjaxHref("questionaryInputForm.do?questionaryDn=" + dn + "&type=" + type + "&publishPreview=" + JSON.stringify(noticeAry))
}

/**
 * 發布
 */
function questionaryPublish(ques_dn, type, isMgr, customerParams={}){
    let publishOption = $('#publishOption').val()
	let postContent = {
		questionaryDn: ques_dn,
        type: type,
        noticeMethod: publishOption
	};
	postContent = {...postContent, ...customerParams};
    $.post("questionaryPublish.do", postContent, function(data){
        if(data.success){
            sweetAlertTipShow(data.returnMsg).then((result) => {
                if(result.isConfirmed){
                    questionaryIndex(isMgr, type)
                }
            })
        }else{
            sweetAlertTipShow(data.returnMsg)
        }
    }, 'json')
    /*{
        "success": true,
        "returnMsg": "發布完成",
        "extraInfo": null
    }*/
}

/**
 * 移除問題的附檔
 */
function removeQuestionFile(obj){
    $(obj).parents('.questionPic').eq(0).addClass('d-none')
    $(obj).parents('.questionCard').eq(0).find('.questionMainFile').eq(0).val('')
}

/**
 * 移除選項的附檔
 */
function removeOptionFile(obj){
    $(obj).parents('.optionPic').eq(0).addClass('d-none')
    $(obj).parents('.optionPic').eq(0).prev().find('.optionFile').eq(0).val('')
    $(obj).parents('.optionPic').eq(0).prev().find('.optionInput').eq(0).data('imageurl', '')
}

/**
 * 題庫選題
 * @param {*} type 問題種類1、2、3、4、5 
 * @param {*} page 頁數
 */
function openQuestionBankModal(type = 1, page = 1){
    //nbgDialogPopup("questionBankList.do?type=" + type + "&page=1", "題庫選題")
    //dialogShow(url, title, className, width, action)
    if(type === 1 && page === 1){
        dialogShow("questionBankList.do?type=" + type + "&page=" + page, "題庫選題", 'modal-lg', '', 'addQuestionBank()')
    }else{
        if(type !== 1 && type !== ''){
            type = $(type).val()
            dialogShow("questionBankList.do?type=" + type + "&page=" + page, "題庫選題", 'modal-lg', '', 'addQuestionBank()')
        }else if(type === ''){
            type = $('#questionBankSelect').val()
            if(page === 'select')page = $(page).val()
            if(page === 'dynamic')page = $('#pageTarget').text()
            dialogShow("questionBankList.do?type=" + type + "&page=" + page, "題庫選題", 'modal-lg', '', 'addQuestionBank()')
        }
    }
}

/**
 * 允許題庫於其他人使用勾選檢查
 * @param {*} obj 
 */
function permissionCheck(obj){
    if($(obj).is(':checked')){
        $(obj).parent().prev().find('.otherOption').eq(0).prop('checked', true)
    }
}

/**
 * 加入題庫取消使用勾選檢查
 * @param {*} obj 
 */
function questionBankCheck(obj){
    if(!$(obj).is(':checked')){
        $(obj).parent().next().find('.otherOption').eq(0).prop('checked', false)
    }
}

/**
 * 隨機產生的html id
 */
function generateHtmlId(){
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    const charactersLength = characters.length;
    let result = characters.charAt(Math.floor(Math.random()* charactersLength)); // Ensure the first character is a letter
    const possibleChars = characters + '0123456789';

    for(let i = 1; i < 6; i++){
        result += possibleChars.charAt(Math.floor(Math.random()* possibleChars.length));
    }
    return result;
}

/**
 * 新增題目的預設html
 */
function defaultQuestionCardHtml(questionAry = null, type = '', element){
    const scoreQaVal = document.querySelector('#scoreQa')?.value || '0';
    const scoreQaValShow = scoreQaVal === '1' ? '' : 'd-none';
    //是否有跳題
    let hasJump = document.querySelectorAll('.hasJump').length > 0 ? true : false;
    const jumpOptionHtml = generateJumpOptionHtml(element);
    //跳題選項的下拉選單(下拉選單沒有跳題設定)
    const hasJumpHtml = `<div class="d-inline-block"><span>跳題題組設定: </span><div class="d-inline-block"><select class="form-select form-select-g jumpSet">${jumpOptionHtml}<select></div></div>`;
    if(questionAry === null){
        const shortUuid = generateHtmlId()
        return `<div class="bg-light initDrag rounded mx-3 mb-2 questionCard" data-qid="${shortUuid}" data-fielddn=''>
			    <div class="p-3 questionListArea">
			        <div class="d-flex align-items-center mb-2">
			            <div class="flex-grow-1 input-group me-2">
			                <input type="text" class="form-control form-control-g questionTitle" id="" placeholder="輸入問題" />
			                <a href="javascript:void(0);" class="icon-photo d-none" title="上傳照片" onclick='$(this).next().click()'></a>
			                <input type='file' class='d-none questionMainFile' accept="image/*" onchange="mainQuestionImgPreview(event,this)"/>
			            </div>
			            <div class="flex-shrink-0">
			                <select class="form-select form-select-g typeSelect" aria-label="" onchange="questionTypeChange(this)">
			                    <option value="1" selected>單行文字</option>
			                    <option value="2">多行文字</option>
			                    <option value="3">單選</option>
			                    <option value="4">複選</option>
			                    <option value="5">下拉選單</option>
			                </select>
			            </div>
			        </div>
			        <div class="row questionPic d-none">
                        <div class="col-lg-6">
                            <div class="d-flex flex-wrap mb-2">
                                <div class="icon-d-file-img w-100 m-0">
                                    <div class="ratio ratio-16x9">
                                        <a href="javascript:void(0);" class="bg-white text-center rounded my-lightbox-toggle">
                                            <img src="" class="w-auto">
                                        </a>
                                    </div>
                                    <div class="icon-d-file-ty d-flex align-items-center">
                                        <span class="text-ellipsis -webkit-text-ellipsis questionPicName"></span>
                                    </div>
                                    <div class="position-absolute top-0 end-0 m-2">
                                        <button class="btn btn-close" type='button' onclick='removeQuestionFile(this)'></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="fs-7 d-flex justify-content-between border-bottom mb-2 answerTip ${scoreQaValShow}">
                        <div>．選項</div>
                        <div class="mx-1">答案</div>
                    </div>
			        <div class="d-flex align-items-center mb-2 questionMain w-100">
			            <div class="w-50">
			                <div class="input-group mt-2">
			                    <input type="text" class="form-control form-control-g textValue" id=""/>
			                </div>
			            </div>
			        </div>
                    <div class="d-flex align-items-center mb-2 questionMain w-100 textValueAnswerArea ${scoreQaValShow}">
			            <div class="w-50">
			                <div class="input-group mt-2">
			                    <input type="text" class="form-control form-control-g textValueAnswer" id=""
                                placeholder="請輸入答案，僅供紀錄答案，系統無法自動批改"/>
			                </div>
			            </div>
			        </div>
			    </div>
			    <div class="mx-2 mb-2 responseZone otherOption" id="response-${shortUuid}">
	                <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                        <div class="d-inline m-1">
                            <div class="input-group">
                                <span class="input-group-text bg-white">字數上限</span>
                                <input type="number" class="form-control form-control-g textLimit" style="max-width: 100px;" placeholder="字數" value="255" aria-label="數字" aria-describedby="A1">
                            </div>
                        </div>
                    </div> 
            	</div>
			    <div class="border-top p-2 d-flex align-items-center justify-content-between">
			        <div class="flex-grow-1">
			            <button class="btn green-btn my-1 multiOption d-none" onclick="addNewOption(this)" type='button'>新增選項</button>
			            <div class="form-check form-check-inline m-sm-2">
			                <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="must-${shortUuid}" value=""/>
			                <label class="form-check-label" for="must-${shortUuid}">必填</label>
			            </div>
                        <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
			                <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="question-${shortUuid}" value="" onchange='questionBankCheck(this)'/>
			                <label class="form-check-label" for="question-${shortUuid}">加入題庫</label>
			            </div>
			            <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
			                <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="permission-${shortUuid}" value="" onchange='permissionCheck(this)'/>
			                <label class="form-check-label" for="permission-${shortUuid}">允許他人於題庫使用</label>
			            </div>
			        </div>
			        <div class="d-flex align-items-center">
			            <div class="m-1">
			                <a role="button" title="複製" href='javascript:void(0);' onclick="copyQuestion(this)" >
			                    <span class="ci tri drive-icon-copy"></span>
			                </a>
			            </div>
			            <div class="m-1">
			                <a role="button" title="刪除" href='javascript:void(0);' onclick="deleteQuestion(this)">
			                    <span class="ci tri drive-icon-delete"></span>
			                </a>
			            </div>
			            <button class="btn copy-btn mx-2 text-nowrap d-none" type="button" data-bs-toggle="collapse" data-bs-target="#response-${shortUuid}" aria-expanded="false">回應驗證</button>
			        </div>
			    </div>
			</div>`
    }else{
        let questionHtml = ''
        for(let i = 0; i < questionAry.length; i++){
            let shortUuid = generateHtmlId()
            let questionType = questionAry[i].svfieldtype
            switch(questionType){
                case '1':
                    questionHtml += `<div class="bg-light initDrag rounded mx-3 mb-2 questionCard" data-qid="${shortUuid}" data-fielddn='${questionAry[i].bean.dn}'>
                        <div class="p-3 questionListArea">
                            <div class="d-flex align-items-center mb-2">
                                <div class="flex-grow-1 input-group me-2">
                                    <input type="text" class="form-control form-control-g questionTitle" id="" placeholder="輸入問題" value='${questionAry[i].svfieldname}'/>
                                    <a href="javascript:void(0);" class="icon-photo d-none" title="上傳照片" onclick='$(this).next().click()'></a>
                                    <input type='file' class='d-none questionMainFile' accept="image/*" onchange="mainQuestionImgPreview(event,this)"/>
                                </div>
                                <div class="flex-shrink-0">
                                    <select class="form-select form-select-g typeSelect" aria-label="" onchange="questionTypeChange(this)">
                                        <option value="1" selected>單行文字</option>
                                        <option value="2">多行文字</option>
                                        <option value="3">單選</option>
                                        <option value="4">複選</option>
                                        <option value="5">下拉選單</option>
                                    </select>
                                </div>
                            </div>
                            <div class="row questionPic d-none">
                                <div class="col-lg-6">
                                    <div class="d-flex flex-wrap mb-2">
                                        <div class="icon-d-file-img w-100 m-0">
                                            <div class="ratio ratio-16x9">
                                                <a href="javascript:void(0);" class="bg-white text-center rounded my-lightbox-toggle">
                                                    <img src="" class="w-auto">
                                                </a>
                                            </div>
                                            <div class="icon-d-file-ty d-flex align-items-center">
                                                <span class="text-ellipsis -webkit-text-ellipsis questionPicName"></span>
                                            </div>
                                            <div class="position-absolute top-0 end-0 m-2">
                                                <button class="btn btn-close" type='button' onclick='removeQuestionFile(this)'></button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="fs-7 d-flex justify-content-between border-bottom mb-2 answerTip ${scoreQaValShow}">
                                <div>．選項</div>
                                <div class="mx-1">答案</div>
                            </div>
                            <div class="d-flex align-items-center mb-2 questionMain w-100">
                                <div class="w-50">
                                    <div class="input-group mt-2">
                                        <input type="text" class="form-control form-control-g textValue" id="" value='${questionAry[i].hasOwnProperty('businessCategory')? questionAry[i].businessCategory : ``}'/>
                                    </div>
                                </div>
                            </div>
                            <div class="d-flex align-items-center mb-2 questionMain w-100 textValueAnswerArea ${scoreQaValShow}">
                                <div class="w-50">
                                    <div class="input-group mt-2">
                                        <input type="text" class="form-control form-control-g textValueAnswer" id=""
                                        placeholder="請輸入答案，僅供紀錄答案，系統無法自動批改"
                                        value='${questionAry[i].hasOwnProperty('businessCategory')? questionAry[i].businessCategory : ``}'/>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="mx-2 mb-2 responseZone otherOption" id="response-${shortUuid}">
                            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                                <div class="d-inline m-1">
                                    <div class="input-group">
                                        <span class="input-group-text bg-white">字數上限</span>
                                        <input type="number" class="form-control form-control-g textLimit" style="max-width: 100px;" placeholder="字數" value="${questionAry[i].svfieldwidth}" aria-label="數字" aria-describedby="A1">
                                    </div>
                                </div>
                            </div> 
                        </div>
                        <div class="border-top p-2 d-flex align-items-center justify-content-between">
                            <div class="flex-grow-1">
                                <button class="btn green-btn my-1 multiOption d-none" onclick="addNewOption(this)" type='button'>新增選項</button>
                                <div class="form-check form-check-inline m-sm-2">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" ${questionAry[i].svfieldrequire === `1` ? `checked` : ``} id="must-${shortUuid}" value=""/>
                                    <label class="form-check-label" for="must-${shortUuid}">必填</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="question-${shortUuid}" value="" onchange='questionBankCheck(this)'/>
                                    <label class="form-check-label" for="question-${shortUuid}">加入題庫</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="permission-${shortUuid}" value="" onchange='permissionCheck(this)'/>
                                    <label class="form-check-label" for="permission-${shortUuid}">允許他人於題庫使用</label>
                                </div>
                            </div>
                            <div class="d-flex align-items-center">
                                <div class="m-1">
                                    <a role="button" title="複製" href='javascript:void(0);' onclick="copyQuestion(this)" >
                                        <span class="ci tri drive-icon-copy"></span>
                                    </a>
                                </div>
                                <div class="m-1">
                                    <a role="button" title="刪除" href='javascript:void(0);' onclick="deleteQuestion(this,'${questionAry[i].bean.dn}')">
                                        <span class="ci tri drive-icon-delete"></span>
                                    </a>
                                </div>
                                <button class="btn copy-btn mx-2 text-nowrap d-none" type="button" data-bs-toggle="collapse" data-bs-target="#response-${shortUuid}" aria-expanded="false">回應驗證</button>
                            </div>
                        </div>
                    </div>`
                    break
                case '2':
                    questionHtml += `<div class="bg-light initDrag rounded mx-3 mb-2 questionCard" data-qid="${shortUuid}" data-fielddn='${questionAry[i].bean.dn}'>
                        <div class="p-3 questionListArea">
                            <div class="d-flex align-items-center mb-2">
                                <div class="flex-grow-1 input-group me-2">
                                    <input type="text" class="form-control form-control-g questionTitle" id="" placeholder="輸入問題" value='${questionAry[i].svfieldname}'/>
                                    <a href="javascript:void(0);" class="icon-photo d-none" title="上傳照片" onclick='$(this).next().click()'></a>
                                    <input type='file' class='d-none questionMainFile' accept="image/*" onchange="mainQuestionImgPreview(event,this)"/>
                                </div>
                                <div class="flex-shrink-0">
                                    <select class="form-select form-select-g typeSelect" aria-label="" onchange="questionTypeChange(this)">
                                        <option value="1">單行文字</option>
                                        <option value="2" selected>多行文字</option>
                                        <option value="3">單選</option>
                                        <option value="4">複選</option>
                                        <option value="5">下拉選單</option>
                                    </select>
                                </div>
                            </div>
                            <div class="row questionPic d-none">
                                <div class="col-lg-6">
                                    <div class="d-flex flex-wrap mb-2">
                                        <div class="icon-d-file-img w-100 m-0">
                                            <div class="ratio ratio-16x9">
                                                <a href="javascript:void(0);" class="bg-white text-center rounded my-lightbox-toggle" >
                                                    <img src="" class="w-auto">
                                                </a>
                                            </div>
                                            <div class="icon-d-file-ty d-flex align-items-center">
                                                <span class="text-ellipsis -webkit-text-ellipsis questionPicName"></span>
                                            </div>
                                            <div class="position-absolute top-0 end-0 m-2">
                                                <button class="btn btn-close" type='button' onclick='removeQuestionFile(this)'></button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="fs-7 d-flex justify-content-between border-bottom mb-2 answerTip ${scoreQaValShow}">
                                <div>．選項</div>
                                <div class="mx-1">答案</div>
                            </div>
                            <div class="d-flex align-items-center mb-2 questionMain w-100">
                                <div class="w-50">
                                    <div class="input-group mt-2">
                                        <textarea class="form-control form-control-g textValue" id="">${questionAry[i].hasOwnProperty('businessCategory')? questionAry[i].businessCategory : ``}</textarea>
                                    </div>
                                </div>
                            </div>
                            <div class="d-flex align-items-center mb-2 questionMain w-100 textValueAnswerArea ${scoreQaValShow}">
                                <div class="w-50">
                                    <div class="input-group mt-2">
                                        <textarea class="form-control form-control-g textValueAnswer" id=""
                                        placeholder="請輸入答案，僅供紀錄答案，系統無法自動批改">${questionAry[i].hasOwnProperty('businessCategory')? questionAry[i].businessCategory : ``}</textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="mx-2 mb-2 responseZone otherOption" id="response-${shortUuid}">
                            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                                <div class="d-inline m-1">
                                    <div class="input-group">
                                        <span class="input-group-text bg-white">字數上限</span>
                                        <input type="number" class="form-control form-control-g textLimit" style="max-width: 100px;" placeholder="字數" value="${questionAry[i].svfieldwidth}" aria-label="數字" aria-describedby="A1">
                                    </div>
                                </div>
                            </div> 
                        </div>
                        <div class="border-top p-2 d-flex align-items-center justify-content-between">
                            <div class="flex-grow-1">
                                <button class="btn green-btn my-1 multiOption d-none" onclick="addNewOption(this)" type='button'>新增選項</button>
                                <div class="form-check form-check-inline m-sm-2">
                                    <input class="form-check-input form-check-input-g otherOption" ${questionAry[i].svfieldrequire === `1` ? `checked` : ``} type="checkbox" id="must-${shortUuid}" value=""/>
                                    <label class="form-check-label" for="must-${shortUuid}">必填</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="question-${shortUuid}" value="" onchange='questionBankCheck(this)'/>
                                    <label class="form-check-label" for="question-${shortUuid}">加入題庫</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="permission-${shortUuid}" value="" onchange='permissionCheck(this)'/>
                                    <label class="form-check-label" for="permission-${shortUuid}">允許他人於題庫使用</label>
                                </div>
                            </div>
                            <div class="d-flex align-items-center">
                                <div class="m-1">
                                    <a role="button" title="複製" href='javascript:void(0);' onclick="copyQuestion(this)" >
                                        <span class="ci tri drive-icon-copy"></span>
                                    </a>
                                </div>
                                <div class="m-1">
                                    <a role="button" title="刪除" href='javascript:void(0);' onclick="deleteQuestion(this,'${questionAry[i].bean.dn}')">
                                        <span class="ci tri drive-icon-delete"></span>
                                    </a>
                                </div>
                                <button class="btn copy-btn mx-2 text-nowrap d-none" type="button" data-bs-toggle="collapse" data-bs-target="#response-${shortUuid}" aria-expanded="false">回應驗證</button>
                            </div>
                        </div>
                    </div>`
                    break
                case '3': {
                    let optionAry = questionAry[i].svfieldoption.split('#')
                    let optionAnswerAry = questionAry[i].svfieldanswer ? questionAry[i].svfieldanswer.split('#'): []
                    let hasOther = false
                    optionAry = optionAry.filter((item) => {
                        if(item === '~~OTHER'){
                            hasOther = true
                            return false
                        }
                        return item !== '~~OTHER'
                    })
                    questionHtml += `<div class="bg-light initDrag rounded mx-3 mb-2 questionCard" data-qid="${shortUuid}" data-fielddn='${questionAry[i].bean.dn}'>
                        <div class="p-3 questionListArea">
                            <div class="d-flex align-items-center mb-2">
                                <div class="flex-grow-1 input-group me-2">
                                    <input type="text" class="form-control form-control-g questionTitle" id="" placeholder="輸入問題" value='${questionAry[i].svfieldname}'/>
                                    <a href="javascript:void(0);" class="icon-photo d-none" title="上傳照片" onclick='$(this).next().click()'></a>
                                    <input type='file' class='d-none questionMainFile' accept="image/*" onchange="mainQuestionImgPreview(event,this)"/>
                                </div>
                                <div class="flex-shrink-0">
                                    <select class="form-select form-select-g typeSelect" aria-label="" onchange="questionTypeChange(this)">
                                        <option value="1">單行文字</option>
                                        <option value="2">多行文字</option>
                                        <option value="3" selected>單選</option>
                                        <option value="4">複選</option>
                                        <option value="5">下拉選單</option>
                                    </select>
                                </div>
                            </div>
                            <div class="row questionPic d-none">
                                <div class="col-lg-6">
                                    <div class="d-flex flex-wrap mb-2">
                                        <div class="icon-d-file-img w-100 m-0">
                                            <div class="ratio ratio-16x9">
                                                <a href="javascript:void(0);" class="bg-white text-center rounded my-lightbox-toggle">
                                                    <img src="" class="w-auto">
                                                </a>
                                            </div>
                                            <div class="icon-d-file-ty d-flex align-items-center">
                                                <span class="text-ellipsis -webkit-text-ellipsis questionPicName"></span>
                                            </div>
                                            <div class="position-absolute top-0 end-0 m-2">
                                                <button class="btn btn-close" type='button' onclick='removeQuestionFile(this)'></button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="fs-7 d-flex justify-content-between border-bottom mb-2 answerTip ${scoreQaValShow}">
                                <div>．選項</div>
                                <div class="mx-1">答案</div>
                            </div>`
                  	const newId = generateHtmlId()
                    for(let i = 0; i < optionAry.length; i++){
						optionAry[i] = filterTags(optionAry[i]);
                        let spliceNum = optionAry[i].indexOf('<')
                        let optionTitle = spliceNum === -1 ? optionAry[i] : optionAry[i].substring(0, spliceNum)
                        let regex_src = /<img[^>]*src="([^"]*)"[^>]*>/
                        let regex_name = /<img[^>]*data-name="([^"]*)"[^>]*>/
                        let optionImage = spliceNum === -1 ? '' : optionAry[i].substring(spliceNum).match(regex_src)[1]
                        let optionImageName = ''
                        if(optionAry[i].indexOf('data-name') !== -1){
                            optionImageName = spliceNum === -1 ? '' : optionAry[i].substring(spliceNum).match(regex_name)[1]
                        }
                        const isAnswer = optionAnswerAry.some((item) => {
                            return item === optionAry[i]
                        })
                        
                        questionHtml += `<div class="mb-2 answer-checked py-1  ${isAnswer ? `answer-checked-true` : ``}">
                                        <div class="d-flex align-items-center questionMain w-100">
                                            <div class="w-50">
                                                <div class="input-group me-2">
                                                    <input type="text" class="form-control form-control-g optionInput" data-imageurl='<img src="${optionImage}" data-name="${optionImageName}" class="d-none"/>' value='${optionTitle}' placeholder="輸入選項" />
                                                    <a href="javascript:void(0);" class="icon-photo" title="上傳照片" onclick="$(this).next().click()"></a>
                                                    <input type='file' class='optionFile d-none' onchange='optionImgPreview(event,this)' accept="image/*" />
                                                </div>
                                            </div>
                                            <div class="ms-1 flex-fill ${hasJump ? `jumpParent` : ``}">
                                                <button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>
                                                ${hasJump ? hasJumpHtml : ``}
                                            </div>
                                            <div class="form-check answerCheckArea ${scoreQaValShow}">
                                                <input class="form-check-input form-check-input-g qaAnswer" type="radio" 
                                                name="${newId}-radio" id="" value="" ${isAnswer ? `checked` : ``}/>
                                            </div>
                                        </div>
                                        <div class="d-flex flex-wrap mx-4 optionPic mt-2 ${optionImage !== '' ? `` : `d-none`}">
                                            <div class="icon-d-file-img">
                                                <div class="d-file-area-img">
                                                    <a href="${optionImage}" class="my-lightbox-toggle">
                                                        <img src="${optionImage}" class="img-fluid">
                                                    </a>
                                                </div>
                                                ${optionImageName === '' ? `<div class="icon-d-file-ty d-flex align-items-center d-none">` :
                                `<div class="icon-d-file-ty d-flex align-items-center">`}
                                                    <span class="text-ellipsis -webkit-text-ellipsis optionPicName">${optionImageName}</span>
                                                </div>
                                                <div class="position-absolute top-0 end-0 m-2">
                                                    <button class="btn btn-close" type='button' onclick="removeOptionFile(this)"></button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>`
                    }
                    if(hasOther && scoreQaVal === '1'){
                        const newId = generateHtmlId()
                        questionHtml += `<div class="d-flex align-items-center mb-2 otherQuestion questionMain w-100">
                            <div class="form-check answerCheckArea ${scoreQaValShow}">
                                <input class="form-check-input form-check-input-g" type='radio'
                                    name="${newId}-radio" id="" value="" />
                            </div>
                            <div class="w-50">
                                <div class="input-group me-2">
                                    <input type="text" class="form-control form-control-g" disabled placeholder="其他" value='其他' />
                                </div>
                            </div>
                        </div>`
                    }
                    questionHtml += `</div>
                        <div class="mx-2 mb-2 responseZone otherOption" id="response-${shortUuid}">
                            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                                <div class="form-check form-check-inline m-sm-2 finalOther ${scoreQaVal === '1' ? `d-none` : ``}">
                                    <input class="form-check-input form-check-input-g otherOption" ${hasOther ? `checked` : ``} type="checkbox" id="other-${shortUuid}" value="" onchange="addNewOption(this,true)">
                                    <label class="form-check-label" for="other-${shortUuid}">最後提供「其他」選項</label>
                                </div>
                                <div class="answer-score ${scoreQaValShow}">
                                    <div class="input-group">
                                        <span class="input-group-text">可獲得分數</span>
                                        <input type="number" class="form-control form-control-g optionScore" placeholder="請輸入數字" step="1" 
                                        value="${questionAry[i].svfieldscore ?? ``}">
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="border-top p-2 d-flex align-items-center justify-content-between">
                            <div class="flex-grow-1">
                                <button class="btn green-btn my-1 multiOption" onclick="addNewOption(this)" type='button'>新增選項</button>
                                <div class="form-check form-check-inline m-sm-2">
                                    <input class="form-check-input form-check-input-g otherOption" ${questionAry[i].svfieldrequire === `1` ? `checked` : ``} type="checkbox" id="must-${shortUuid}" value="" />
                                    <label class="form-check-label" for="must-${shortUuid}">必填</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="question-${shortUuid}" value="" onchange='questionBankCheck(this)'/>
                                    <label class="form-check-label" for="question-${shortUuid}">加入題庫</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="permission-${shortUuid}" value="" onchange='permissionCheck(this)'/>
                                    <label class="form-check-label" for="permission-${shortUuid}">允許他人於題庫使用</label>
                                </div>
                            </div>
                            <div class="d-flex align-items-center">
                                <div class="m-1">
                                    <a role="button" title="複製" href='javascript:void(0);' onclick="copyQuestion(this)" >
                                        <span class="ci tri drive-icon-copy"></span>
                                    </a>
                                </div>
                                <div class="m-1">
                                    <a role="button" title="刪除" href='javascript:void(0);' onclick="deleteQuestion(this,'${questionAry[i].bean.dn}')">
                                        <span class="ci tri drive-icon-delete"></span>
                                    </a>
                                </div>
                                <button class="btn copy-btn mx-2 text-nowrap d-none" type="button" data-bs-toggle="collapse" data-bs-target="#response-${shortUuid}" aria-expanded="false">回應驗證</button>
                            </div>
                        </div>
                    </div>`
                    break
                }
                case '4': {
                    let optionAry = questionAry[i].svfieldoption.split('#')
                    let optionAnswerAry = questionAry[i].svfieldanswer ? questionAry[i].svfieldanswer.split('#'): []
                    let hasOther = false
                    optionAry = optionAry.filter((item) => {
                        if(item === '~~OTHER'){
                            hasOther = true
                            return false
                        }
                        return item !== '~~OTHER'
                    })
                    questionHtml += `<div class="bg-light initDrag rounded mx-3 mb-2 questionCard" data-qid="${shortUuid}" data-fielddn='${questionAry[i].bean.dn}'>
                        <div class="p-3 questionListArea">
                            <div class="d-flex align-items-center mb-2">
                                <div class="flex-grow-1 input-group me-2">
                                    <input type="text" class="form-control form-control-g questionTitle" id="" placeholder="輸入問題" value='${questionAry[i].svfieldname}'/>
                                    <a href="javascript:void(0);" class="icon-photo d-none" title="上傳照片" onclick='$(this).next().click()'></a>
                                    <input type='file' class='d-none questionMainFile' accept="image/*" onchange="mainQuestionImgPreview(event,this)"/>
                                </div>
                                <div class="flex-shrink-0">
                                    <select class="form-select form-select-g typeSelect" aria-label="" onchange="questionTypeChange(this)">
                                        <option value="1">單行文字</option>
                                        <option value="2">多行文字</option>
                                        <option value="3">單選</option>
                                        <option value="4" selected>複選</option>
                                        <option value="5">下拉選單</option>
                                    </select>
                                </div>
                            </div>
                            <div class="row questionPic d-none">
                                <div class="col-lg-6">
                                    <div class="d-flex flex-wrap mb-2">
                                        <div class="icon-d-file-img w-100 m-0">
                                            <div class="ratio ratio-16x9">
                                                <a href="javascript:void(0);" class="bg-white text-center rounded my-lightbox-toggle">
                                                    <img src="" class="w-auto">
                                                </a>
                                            </div>
                                            <div class="icon-d-file-ty d-flex align-items-center">
                                                <span class="text-ellipsis -webkit-text-ellipsis questionPicName"></span>
                                            </div>
                                            <div class="position-absolute top-0 end-0 m-2">
                                                <button class="btn btn-close" type='button' onclick='removeQuestionFile(this)'></button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="fs-7 d-flex justify-content-between border-bottom mb-2 answerTip ${scoreQaValShow}">
                                <div>．選項</div><div class="mx-1">答案</div>
                            </div>`
                   	const newId = generateHtmlId()
                    for(let i = 0; i < optionAry.length; i++){
						optionAry[i] = filterTags(optionAry[i]);
                        let spliceNum = optionAry[i].indexOf('<')
                        let optionTitle = spliceNum === -1 ? optionAry[i] : optionAry[i].substring(0, spliceNum)
                        let regex_src = /<img[^>]*src="([^"]*)"[^>]*>/
                        let regex_name = /<img[^>]*data-name="([^"]*)"[^>]*>/
                        let optionImage = spliceNum === -1 ? '' : optionAry[i].substring(spliceNum).match(regex_src)[1]
                        let optionImageName = ''
                        if(optionAry[i].indexOf('data-name') !== -1){
                            optionImageName = spliceNum === -1 ? '' : optionAry[i].substring(spliceNum).match(regex_name)[1]
                        }
                        const isAnswer = optionAnswerAry.some((item) => {
                            return item === optionAry[i]
                        })
                        
                        questionHtml += `<div class="mb-2 answer-checked py-1  ${isAnswer ? `answer-checked-true` : ``}">
                                        <div class="d-flex align-items-center questionMain w-100">
                                            <div class="w-50">
                                                <div class="input-group me-2">
                                                    <input type="text" class="form-control form-control-g optionInput" data-imageurl='<img src="${optionImage}" data-name="${optionImageName}" class="d-none"/>' value='${optionTitle}' placeholder="輸入選項" />
                                                    <a href="javascript:void(0);" class="icon-photo" title="上傳照片" onclick="$(this).next().click()"></a>
                                                    <input type='file' class='optionFile d-none' onchange='optionImgPreview(event,this)' accept="image/*" />
                                                </div>
                                            </div>
                                            <div class="ms-1 flex-fill">
                                                <button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>                                          
                                            </div>
                                            <div class="form-check answerCheckArea ${scoreQaValShow}">
                                                <input class="form-check-input form-check-input-g qaAnswer" type="checkbox" name="${newId}-checkbox" 
                                                id="" value="" ${isAnswer ? `checked` : ``}/>
                                            </div>
                                        </div>
                                        <div class="d-flex flex-wrap mx-4 optionPic mt-2 ${optionImage !== '' ? `` : `d-none`}">
                                            <div class="icon-d-file-img">
                                                <div class="d-file-area-img">
                                                    <a href="${optionImage}" class="my-lightbox-toggle">
                                                        <img src="${optionImage}" class="img-fluid">
                                                    </a>
                                                </div>
                                                ${optionImageName === '' ? `<div class="icon-d-file-ty d-flex align-items-center d-none">` :
                                `<div class="icon-d-file-ty d-flex align-items-center">`}
                                                    <span class="text-ellipsis -webkit-text-ellipsis optionPicName">${optionImageName}</span>
                                                </div>
                                                <div class="position-absolute top-0 end-0 m-2">
                                                    <button class="btn btn-close" type='button' onclick="removeOptionFile(this)"></button>
                                                </div>
                                            </div>
                                    </div>
                                    </div>`
                    }
                    if(hasOther && scoreQaVal === '1'){
                        const newId = generateHtmlId()
                        questionHtml += `<div class="d-flex align-items-center mb-2 otherQuestion questionMain w-100">
                            <div class="form-check answerCheckArea ${scoreQaValShow}">
                                <input class="form-check-input form-check-input-g" type='checkbox' name="${newId}-checkbox" id="" value="" />
                            </div>
                            <div class="w-50">
                                <div class="input-group me-2">
                                    <input type="text" class="form-control form-control-g" disabled placeholder="其他" value='其他' />
                                </div>
                            </div>
                        </div>`
                    }
                    questionHtml += `</div>
                        <div class="mx-2 mb-2 responseZone otherOption" id="response-${shortUuid}">
                            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                                <div class="d-inline m-1">
                                    <div class="input-group">
                                        <div class="d-none input-group-text">
                                            <input class="form-check-input form-check-input-g mt-0" type="checkbox" value="" aria-label="Checkbox for following text input">
                                        </div>
                                        <span class="input-group-text bg-white">勾選數上限</span>
                                        <input type="number" class="form-control form-control-g maxInput" value="${questionAry[i].hasOwnProperty('st')? questionAry[i].st : 0}" min="0" style="max-width: 100px;" placeholder="上限" aria-label="數字" aria-describedby="A1">
                                    </div>
                                </div>
                                <div class="d-inline m-1">
                                    <div class="input-group">
                                        <span class="input-group-text bg-white">勾選數下限</span>
                                        <input type="number" class="form-control form-control-g minInput" value="${questionAry[i].hasOwnProperty('votesMin')? questionAry[i].votesMin : 0}" min="0" style="max-width: 100px;" placeholder="下限" aria-label="數字" aria-describedby="A1">
                                    </div>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 multiOption finalOther ${scoreQaVal === '1' ? `d-none` : ``}">
                                    <input class="form-check-input form-check-input-g otherOption" ${hasOther ? `checked` : ``} type="checkbox" id="other-${shortUuid}" value="" onchange="addNewOption(this,true)">
                                    <label class="form-check-label" for="other-${shortUuid}">最後提供「其他」選項</label>
                                </div>
                                <div class="answer-score ${scoreQaValShow}">
                                    <div class="input-group">
                                        <span class="input-group-text">可獲得分數</span>
                                        <input type="number" class="form-control form-control-g optionScore" placeholder="請輸入數字" step="1" 
                                        value="${questionAry[i].svfieldscore ?? ``}">
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="border-top p-2 d-flex align-items-center justify-content-between">
                            <div class="flex-grow-1">
                                <button class="btn green-btn my-1 multiOption" onclick="addNewOption(this)" type='button'>新增選項</button>
                                <div class="form-check form-check-inline m-sm-2">
                                    <input class="form-check-input form-check-input-g otherOption" ${questionAry[i].svfieldrequire === `1` ? `checked` : ``} type="checkbox" id="must-${shortUuid}" value=""/>
                                    <label class="form-check-label" for="must-${shortUuid}">必填</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="question-${shortUuid}" value="" onchange='questionBankCheck(this)'/>
                                    <label class="form-check-label" for="question-${shortUuid}">加入題庫</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="permission-${shortUuid}" value="" onchange='permissionCheck(this)'/>
                                    <label class="form-check-label" for="permission-${shortUuid}">允許他人於題庫使用</label>
                                </div>
                            </div>
                            <div class="d-flex align-items-center">
                                <div class="m-1">
                                    <a role="button" title="複製" href='javascript:void(0);' onclick="copyQuestion(this)" >
                                        <span class="ci tri drive-icon-copy"></span>
                                    </a>
                                </div>
                                <div class="m-1">
                                    <a role="button" title="刪除" href='javascript:void(0);' onclick="deleteQuestion(this,'${questionAry[i].bean.dn}')">
                                        <span class="ci tri drive-icon-delete"></span>
                                    </a>
                                </div>
                                <button class="btn copy-btn mx-2 text-nowrap d-none" type="button" data-bs-toggle="collapse" data-bs-target="#response-${shortUuid}" aria-expanded="false">回應驗證</button>
                            </div>
                        </div>
                    </div>`
                    break;
                }
                case '5': {
                    let optionAry = questionAry[i].svfieldoption.split('#')
                    let optionAnswerAry = questionAry[i].svfieldanswer ? questionAry[i].svfieldanswer.split('#'): []
                    let hasOther = false
                    optionAry = optionAry.filter((item) => {
                        if(item === '~~OTHER'){
                            hasOther = true
                            return false
                        }
                        return item !== '~~OTHER'
                    })
                    questionHtml += `<div class="bg-light initDrag rounded mx-3 mb-2 questionCard" data-qid="${shortUuid}" data-fielddn='${questionAry[i].bean.dn}'>
                        <div class="p-3 questionListArea">
                            <div class="d-flex align-items-center mb-2">
                                <div class="flex-grow-1 input-group me-2">
                                    <input type="text" class="form-control form-control-g questionTitle" id="" placeholder="輸入問題" value='${questionAry[i].svfieldname}'/>
                                    <a href="javascript:void(0);" class="icon-photo d-none" title="上傳照片" onclick='$(this).next().click()'></a>
                                    <input type='file' class='d-none questionMainFile' accept="image/*" onchange="mainQuestionImgPreview(event,this)"/>
                                </div>
                                <div class="flex-shrink-0">
                                    <select class="form-select form-select-g typeSelect" aria-label="" onchange="questionTypeChange(this)">
                                        <option value="1">單行文字</option>
                                        <option value="2">多行文字</option>
                                        <option value="3">單選</option>
                                        <option value="4">複選</option>
                                        <option value="5" selected>下拉選單</option>
                                    </select>
                                </div>
                            </div>
                            <div class="row questionPic d-none">
                                <div class="col-lg-6">
                                    <div class="d-flex flex-wrap mb-2">
                                        <div class="icon-d-file-img w-100 m-0">
                                            <div class="ratio ratio-16x9">
                                                <a href="javascript:void(0);" class="bg-white text-center rounded my-lightbox-toggle">
                                                    <img src="" class="w-auto">
                                                </a>
                                            </div>
                                            <div class="icon-d-file-ty d-flex align-items-center">
                                                <span class="text-ellipsis -webkit-text-ellipsis questionPicName"></span>
                                            </div>
                                            <div class="position-absolute top-0 end-0 m-2">
                                                <button class="btn btn-close" type='button' onclick='removeQuestionFile(this)'></button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="fs-7 d-flex justify-content-between border-bottom mb-2 answerTip ${scoreQaValShow}">
                                <div>．選項</div>
                                <div class="mx-1">答案</div>
                            </div>`
                    for(let i = 0; i < optionAry.length; i++){
                        const isAnswer = optionAnswerAry.some((item) => {
                            return item === optionAry[i]
                        })
                        questionHtml += `
                        <div class="mb-2 answer-checked py-1 ${isAnswer ? `answer-checked-true` : ``}">
                            <div class="d-flex align-items-center questionMain w-100">
                                <div class="w-50">
                                    <div class="input-group me-2">
                                        <span class="input-group-text selectNumber">${i + 1}</span>
                                        <input type="text" class="form-control form-control-g optionInput" placeholder="輸入選項" aria-label="" aria-describedby="" value='${optionAry[i]}'>
                                    </div>
                                </div>
                                <div class="ms-1 flex-fill">
                                    <button class="btn-close btn-close-rounded" type='button' onclick='removeQuestion(this)'></button>
                                </div>
                                <div class="form-check answerCheckArea ${scoreQaValShow}">
                                    <input class="form-check-input form-check-input-g qaAnswer" type="radio" name="${shortUuid}-select" 
                                    id="" value="" ${isAnswer ? `checked` : ``}/>
                                </div>
                            </div>
                        </div>`
                    }
                    if(hasOther && scoreQaVal === '1'){
                        questionHtml += `
                        <div class="d-flex align-items-center mb-2 answer-checked py-1 ps-1">
                            <div class="d-flex align-items-center otherQuestion questionMain w-100">
                                <div class="w-50">
                                    <div class="input-group">
                                        <span class="input-group-text selectNumber">${optionAry.length + 1}</span>
                                        <input type="text" disabled class="form-control form-control-g" value="其他" placeholder="輸入選項" aria-label="" aria-describedby="">
                                    </div>
                                </div>
                                <div class="d-flex form-check flex-fill justify-content-end pe-2 answerCheckArea ${scoreQaValShow}">
                                    <input class="form-check-input form-check-input-g" type="radio"
                                    name="${shortUuid}-select" id="" value="">
                                </div>
                            </div>
                        </div>`
                    }
                    questionHtml += `</div>
                        <div class="mx-2 mb-2 responseZone otherOption" id="response-${shortUuid}">
                            <div class="d-flex align-items-center flex-wrap p-2 alert alert-secondary">
                                <div class="form-check form-check-inline m-sm-2 finalOther  ${scoreQaVal === '1' ? `d-none` : ``}">
                                    <input class="form-check-input form-check-input-g otherOption" ${hasOther ? `checked` : ``} type="checkbox" id="other-${shortUuid}" value="" onchange="addNewOption(this,true)">
                                    <label class="form-check-label" for="other-${shortUuid}">最後提供「其他」選項</label>
                                </div>
                                <div class="answer-score ${scoreQaValShow}">
                                    <div class="input-group">
                                        <span class="input-group-text">可獲得分數</span>
                                        <input type="number" class="form-control form-control-g optionScore" 
                                        placeholder="請輸入數字" step="1" value="${questionAry[i].svfieldscore ? questionAry[i].svfieldscore : ``}">
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="border-top p-2 d-flex align-items-center justify-content-between">
                            <div class="flex-grow-1">
                                <button class="btn green-btn my-1 multiOption" onclick="addNewOption(this)" type='button'>新增選項</button>
                                <div class="form-check form-check-inline m-sm-2">
                                    <input class="form-check-input form-check-input-g otherOption" ${questionAry[i].svfieldrequire === `1` ? `checked` : ``} type="checkbox" id="must-${shortUuid}" value=""/>
                                    <label class="form-check-label" for="must-${shortUuid}">必填</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="question-${shortUuid}" value="" onchange='questionBankCheck(this)'/>
                                    <label class="form-check-label" for="question-${shortUuid}">加入題庫</label>
                                </div>
                                <div class="form-check form-check-inline m-sm-2 ${type === '1' ? `` : `d-none`}">
                                    <input class="form-check-input form-check-input-g otherOption" type="checkbox" id="permission-${shortUuid}" value="" onchange='permissionCheck(this)'/>
                                    <label class="form-check-label" for="permission-${shortUuid}">允許他人於題庫使用</label>
                                </div>
                            </div>
                            <div class="d-flex align-items-center">
                                <div class="m-1">
                                    <a role="button" title="複製" href='javascript:void(0);' onclick="copyQuestion(this)" >
                                        <span class="ci tri drive-icon-copy"></span>
                                    </a>
                                </div>
                                <div class="m-1">
                                    <a role="button" title="刪除" href='javascript:void(0);' onclick="deleteQuestion(this,'${questionAry[i].bean.dn}')">
                                        <span class="ci tri drive-icon-delete"></span>
                                    </a>
                                </div>
                                <button class="btn copy-btn mx-2 text-nowrap d-none" type="button" data-bs-toggle="collapse" data-bs-target="#response-${shortUuid}" aria-expanded="false">回應驗證</button>
                            </div>
                        </div>
                    </div>`
                    break;
                }
                default:
                    break;
            }
        }

        return questionHtml
    }
}

/**
 * 保存題組
 */
function buildQuestionGroupSaveAry(parentDn = ''){
    const questionGroupArea = document.querySelector('#questionGroupRealArea')
    const groupSaveAry = []
    questionGroupArea.querySelectorAll('.groupCard').forEach((item) => {
        const groupDn = item.dataset?.dn || ''
        const extra = item.querySelectorAll('.groupName')[0].innerHTML.trim()
        groupSaveAry.push(() => {
            return new Promise((resolve, reject) => {
                dojo.xhrPost({
                    url: "questionGroupSave.do",
                    content: { dn: groupDn, extra: extra, parentDn },
                    load: function(response, ioArgs){
                        //回傳新增後的題組dn，並設定給groupCard data
                        item.dataset.dn = response
                        resolve('ok')
                    }
                })
            })
        })
    })

    return groupSaveAry
}

/**
 * 組合問題加入題組的ary
 * join 1:加入 | 0:移除 
 */
function buildQuestionGroupAddQuestion(join){
    const questionGroupArea = document.querySelector('#questionGroupRealArea')
    const groupSaveAry = []
    questionGroupArea.querySelectorAll('.groupCard').forEach((item) => {
        const groupDn = item.dataset?.dn || ''
        item.querySelectorAll('.questionCard').forEach((item2) => {
            // const questionDn = item2.dataset?.fielddn || ''
            const questionDn = $(item2).data('fielddn')
            groupSaveAry.push(() => {
                return new Promise((resolve, reject) => {
                    dojo.xhrPost({
                        url: "questionJoinGroup.do",
                        content: { questionDn, groupDn, join },
                        load: function(response, ioArgs){
                            resolve('ok')
                        }
                    })
                })
            })
        })
    })

    return groupSaveAry
}

/**
 * 移除題組裡的問題，由於新版的問題是直接刪掉，不知道們有移除題組會不會影響什麼，所以刪除前還時先移除題組裡的問題
 * @param {*} questionDn 
 * @param {*} groupDn 
 */
function removeGroupQuestion(questionDn = '', groupDn = '',){
    return new Promise((resolve, reject) => {
        dojo.xhrPost({
            url: "questionJoinGroup.do",
            content: { questionDn, groupDn, join: '0' },
            load: function(response, ioArgs){
                resolve('ok')
            }
        })
    })
}

/**
 * 跳題設定
 * @param {*} obj 
 * @returns 
 */
function buildQuestionJumpSetAry(){
    const questionJumpSetAry = []
    document.querySelectorAll('.questionCard').forEach((item) => {
        //$(this).val().trim() + $(this).data('imageurl')
        const type = item.querySelectorAll('.typeSelect')[0].value
        if(type === '3'){
            const questionOptionDn = item.dataset?.fielddn || ''
			if(questionOptionDn != ""){
				const questionOption = []
				const questionRelation = []
				item.querySelectorAll('.optionInput').forEach((item2) => {
				    questionOption.push(item2.value.trim() + item2.dataset?.imageurl || '')
				})
				item.querySelectorAll('.jumpSet').forEach((item2) => {
				    const currentVal = item2.value.trim()
				    if(currentVal === ''){
				        questionRelation.push('')
				    }else if(currentVal.indexOf('question-') === 0){
				        Array.from(document.querySelectorAll('.questionCard')).some((item3) => {
				            const qid = item3.dataset?.qid || ''
				            if(qid === currentVal.replace('question-', '')){
				                questionRelation.push(item3.dataset?.fielddn || '')
				                return true //找到後終止遍歷
				            }
				            return false //繼續遍歷
				        })
				    }else{
				        Array.from(document.querySelectorAll('.groupCard')).some((item3) => {
				            const groupid = item3.dataset?.groupid || ''
				            if(groupid === currentVal){
				                questionRelation.push(item3.dataset?.dn || '')
				                return true //找到後終止遍歷
				            }
				            return false //繼續遍歷
				        })
				    }
				})
				questionJumpSetAry.push(() => {
				    return new Promise((resolve, reject) => {
				        $.ajax({
				            url: 'questionLinkSave.do',
				            type: 'POST',
				            traditional: true,
				            data: {
				                questionOptionDn: questionOptionDn,
				                questionOption: questionOption,
				                questionRelation: questionRelation
				            },
				            success: function(result){
				                resolve('ok');
				            },
				            error: function(xhr, status, error){
				                reject(error);
				            }
				        });
				    });
				});
			}
        }
    })

    return questionJumpSetAry

}

//清除所有測驗相關樣式
function resetTest(){
    $('body').find('.textValueAnswer').val('')
    $('body').find('.answer-score').each(function(){
        $(this).find('input[type="number"]').val('')
    })
    $('body').find('.answerCheckArea').each(function(){
        $(this).find('.form-check-input').prop('checked', false)
    })
    $('#answerShow_no').prop('checked', true)
    $('#retestLimit').val('')
    $('#score').val('')
    //重置已選的特效需要清掉
    $('body').find('.questionMain').each(function(){
        $(this).find('[name$="-radio"],[name$="-checkbox"],[name$="-select"]').each(function(){
            if(!$(this).is(':checked')){
                $(this).parents('.answer-checked').eq(0).removeClass('answer-checked-true')
            }
        })
    })
    $('body').find('.textValueAnswerArea,.answerTip,.answer-score,.answerCheckArea').addClass('d-none')
    $('body').find('.otherQuestion').each(function(){
        if($(this).parents('.answer-checked').length > 0){
            $(this).parents('.answer-checked').eq(0).remove()
        }else{
            $(this).remove()
        }
    })
    $('body').find('.finalOther').each(function(){
        $(this).children('input[type="checkbox"]').eq(0).prop('checked', false)
        $(this).removeClass('d-none')
    })
}

