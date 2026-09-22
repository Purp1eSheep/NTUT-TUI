//整合版問卷

//多語系方法
//mcutad有做多語系，jsp會建立window.i18nMessages，若有key則會根據當前語系回傳value，若沒有就回傳fallback
function i18nGetMessage(key, fallback) {
	if (typeof window !== "undefined" && window.i18nMessages && window.i18nMessages[key] != null) {
		return window.i18nMessages[key];
	}
	return fallback;
}
//多語系方法
function i18nFormatMessage(key, fallback, value) {
	return i18nGetMessage(key, fallback).replace("{0}", value);
}

function questionaryInit(type) {
	dojoAjaxHref("questionaryInit.do?type=" + type);
}
function questionaryRoot() {
	dojoAjaxHref("questionaryRoot.do?type=1");
}
function questionaryMgrPick(role) {
	if (role == "1") {
		eipDialogPopup("questionaryMgTree.do?params=1", "<span style='font-size:11pt'>選擇最高管理者</span>");
	} else {
		eipDialogPopup("questionaryMgTree.do?params=2", "<span style='font-size:11pt'>選擇可發布成員</span>");
	}
}
function questionaryMgrAdd(role) {
	var qType = document.getElementById("systemType").value;
	var usersDn = orgtreeChkAll3();	//====程式位於box_oregtree.js=======
	if (usersDn) {
		dojo.xhrPost({
			url: "questionaryMgrAdd.do",
			content: { role: role, qType: qType, usersDn: usersDn },
			handleAs: "json",
			load: function(response, ioArgs) {
				if (response.returnMsg != null && response.returnMsg != "") {
					alert(response.returnMsg);
				}
				if (response.success) {
					eipDialogClose();
					dijit.byId("floatingBoxParentContainer").refresh();
				}
			}
		});
	}
}
function questionaryMgrDel(dn, role, name) {
	if (confirm("確定要刪除" + (role == 1 ? "管理者" : "發布人") + name + "？")) {
		var qType = document.getElementById("systemType").value;
		dojo.xhrPost({
			url: "questionaryMgrDel.do",
			content: { userDn: dn, role: role, qType: qType },
			handleAs: "json",
			load: function(response, ioArgs) {
				if (response.returnMsg != null && response.returnMsg != "") {
					alert(response.returnMsg);
				}
				if (response.success) {
					eipDialogClose();
					dijit.byId("floatingBoxParentContainer").refresh();
				}
			}
		});
	}
}

//====點選「問卷填寫與查看」========
function questionaryIndex(is_mgr, type) {
	//====type:QUES(問卷1);ACT(活動2)========
	dojoAjaxHref("questionaryIndex.do?sMgr=" + is_mgr + "&type=" + type);
	destroyDojoObject("divQuestionaryContent");
	destroyDojoObject("divQuestionaryTemp");
}
//====顯示問卷清單========
function questionaryList() {
	if (location.href.indexOf('cloudPortal.do') !== -1) {
		if (document.getElementById("status").value == "3") {
			if (location.href.indexOf('cloudPortal.do') !== -1) {
				$('#newDateExpir').removeClass('d-none')
			}
		} else {
			if (location.href.indexOf('cloudPortal.do') !== -1) {
				$('#newDateExpir').addClass('d-none')
			}
		}
	} else {
		if (document.getElementById("status").value == "3") {
			document.getElementById("trPublished").style.display = "";
			document.getElementById("trPublishedLimit").style.display = "";
		} else {
			document.getElementById("trPublished").style.display = "none";
			document.getElementById("trPublishedLimit").style.display = "none";
		}
	}
	dijit.byId("divQuestionaryContent").set("href", "questionaryList.do?" + dojo.formToQuery("questionaryIndexForm"));
}
//====點選「新增問卷」========
function questionaryAddForm() {
	if(location.href.indexOf('cloudPortal.do') !== -1){
		dojoAjaxHref("questionaryAddForm.do?" + dojo.formToQuery("questionaryIndexForm"));
	}else{
		if (document.getElementById("questionaryEditForm"))
			questionaryList();
		nbgDialogPopup("questionaryAddForm.do?" + dojo.formToQuery("questionaryIndexForm"), i18nGetMessage("event.view.questionaryEditBasicInfo", "編輯基本資料"));
		dijit.byId("eipDialog").destroyDescendants();
	}
}
function questionaryOptionSwitch(key) {
	if(key == '0'){
		if(document.getElementById('repeatTr')){
			document.getElementById('repeatTr').style.display = '';
		}
		document.getElementById('answerTr').style.display = 'none';
		document.getElementById('retestTr').style.display = 'none';
	}else{
		if(document.getElementById('repeatTr')){
			document.getElementById('repeatTr').style.display = 'none';
			document.getElementById('repeatDisable').checked = true;
		}
		document.getElementById('answerTr').style.display = '';
		document.getElementById('retestTr').style.display = '';
	}
	// 如果有填寫後可再修改的下拉選單設定的話在執行
	if (document.getElementById("direkQueFormMdy")) {
		if (key === "0") {
			// 一般
			document.getElementById("direkQueFormMdy").style.display = "";
		} else {
			// 測驗
			document.getElementById("direkQueFormMdy").style.display = "none";
		}
	}
}
//====修改名稱與說明========
function questionaryForm(questionary_dn) {
	if (dojo.byId("divSelect2"))
		destroyDojoObject("divSelect2");
	if (dojo.byId("dojoSDate"))
		destroyDojoObject("dojoSDate");
	if (dojo.byId("dojoSTime"))
		destroyDojoObject("dojoSTime");
	if (dojo.byId("dojoEDate"))
		destroyDojoObject("dojoEDate");
	if (dojo.byId("dojoETime"))
		destroyDojoObject("dojoETime");

	nbgDialogPopup("questionaryAddForm.do?questionaryDn=" + questionary_dn + "&typeId=" + document.getElementById("questionaryType").value, i18nGetMessage("event.view.questionaryEditBasicInfo", "編輯基本資料"));
	dijit.byId("eipDialog").destroyDescendants();
}
//====點選「確定新增」========
function questionaryAdd(questionary_dn) {
	var type = document.getElementById("questionaryType").value;
	var theForm = document.getElementById("questionaryBasicForm");
	if(document.getElementById("wysiwygformDesc")){ //====判斷是否有HTML編輯=====
		theForm.formDesc.value = document.getElementById("wysiwygformDesc").contentWindow.document.body.innerHTML;
	}
	var deadlineDate = document.getElementById("deadlineDate").value;
	var deadlineTime = document.getElementById("deadlineTime").value;
	var deadline = deadlineDate + " " + deadlineTime;

	var startDate = document.getElementById("quesStartDate").value;
	var startTime = document.getElementById("quesStartTime").value;
	var startLine = startDate + " " + startTime;

	//var theNowDate = document.getElementById("nowDate").value;
	var theLimit = document.getElementById("limit").value;
	var theStatus = document.getElementById("formStatus").value;

	var bPass = true;
	if (document.getElementById("formName").value == "") {
		alert(i18nGetMessage("event.view.questionaryRequiredName", "請輸入「名稱」。"));
		bPass = false;
	} else if (type == "2" && document.getElementById("textValue").checked == true && document.getElementById("formSite").value.replace(/[\s　]+/g, "") == "") {
		alert(i18nGetMessage("event.view.questionaryRequiredPlace", "請輸入「地點」。"));
		bPass = false;
	} else if (type == "2" && document.getElementById("selectValue") && document.getElementById("selectValue").checked == true) {
		if (document.getElementById("asset").value.replace(/[\s　]+/g, "") == "") {
			alert(i18nGetMessage("event.view.questionarySelectPlace", "請挑選「地點」。"));
			bPass = false;
		} else {
			if (document.getElementById('sDate').value.replace(/[\s　]+/g, "") == "" || document.getElementById('sTime').value.replace(/[\s　]+/g, "") == "" || document.getElementById('eTime').value.replace(/[\s　]+/g, "") == "") {
				alert(i18nGetMessage("event.view.questionaryReservationDateTimeRequired", "預約的日期時間不可為空白！"));
				bPass = false;
			} else {
				var asset = document.getElementById("asset").value.split(":");
				document.getElementById("assetLimit").value = asset[2];
				if (checkTimeLimit(document.getElementById("dojoSDate").value) == false) {
					alert(i18nGetMessage("event.view.questionaryBookingLimitDateExceeded", "超出了可預約的限制日期！"));
					bPass = false;
				} else {
					var sTime = document.getElementById("sTime").value;
					var eTime = document.getElementById("eTime").value;
					var timeS = document.getElementById("viewTS").value;
					var timeE = document.getElementById("viewTE").value;
					var temp = sTime.split(":");
					var tsh = temp[0];
					var tsm = temp[1];
					temp = eTime.split(":");
					var teh = temp[0];
					var tem = temp[1];
					var chk1 = ((tsh * 6) + (tsm / 10)) * 10;
					if ((teh + tem) == "0000") teh = 24;
					var chk2 = ((teh * 6) + (tem / 10)) * 10;
					if ((timeS * 60) > chk1 || (timeE * 60) < chk2) {
						alert(i18nGetMessage("event.view.questionaryBookingTimeExceeded", "預約登記的時段超出了可預約時段！"));
						bPass = false;
					} else if (chk2 - chk1 < 30) {
						alert(i18nGetMessage("event.view.questionaryBookingMinimumDuration", "場地預約登記的時段至少要半小時以上！"));
						bPass = false;
					}
				}
			}
		}
	} else if (document.getElementById("formDesc").value == "") {
		alert(i18nGetMessage("event.view.questionaryRequiredContent", "請輸入「內容」。"));
		bPass = false;
	} else if (startDate.replace(/[\s　]+/g, "") == '' || startTime.replace(/[\s　]+/g, "") == '') {
		alert(i18nGetMessage("event.view.questionaryStartDateTimeRequired", "「起始日期或時間欄位」不得為空白。"));
		bPass = false;
	} else if (deadlineDate.replace(/[\s　]+/g, "") == '' || deadlineTime.replace(/[\s　]+/g, "") == '') {
		alert(i18nGetMessage("event.view.questionaryEndDateTimeRequired", "「結束日期或時間欄位」不得為空白。"));
		bPass = false;
	} else if (startLine > deadline) {
		alert(i18nGetMessage("event.view.questionaryEndDateAfterStart", "「結束日期」必須比「起始日期」晚，請重新輸入。"));
		bPass = false;
	} else if (document.getElementById("telNo").value == "") {
		alert(i18nGetMessage("event.view.questionaryRequiredContactPhone", "請輸入「聯絡電話」。"));
		bPass = false;
	} else if (isNaN(theLimit)) {
		alert(i18nGetMessage("event.view.questionaryCapacityMustNumeric", "「人數上限」必須輸入「數字」。"));
		bPass = false;
	} else if (questionary_dn != '' && theStatus == "3") {
		if (!confirm(i18nGetMessage("event.view.questionaryRevertToPublishingConfirm", "確定將此問卷改回為「發布中」且開放填寫？")))
			bPass = false;
	}
	if (bPass) {
		deadline = startLine + ";" + deadline;
		var circleNo = "";
		var calCycleMsg = "";
		var calCycleMode = "";
		var calCycleOption1 = "";
		var calCycleOption2 = "";
		var calCycleOption3 = "";
		var calCycleOption4 = "";
		var calCycleStart = "";
		var calCycleEndMode = "";
		var calCycleEndDate = "";
		var calCycleEndTimes = "";
		if (document.getElementById("circleNo") != null) {
			circleNo = document.getElementById("circleNo").value;
			calCycleMsg = document.getElementById("calCycleMsg").value;
			calCycleMode = document.getElementById("calCycleMode").value;
			calCycleOption1 = document.getElementById("calCycleOption1").value;
			calCycleOption2 = document.getElementById("calCycleOption2").value;
			calCycleOption3 = document.getElementById("calCycleOption3").value;
			calCycleOption4 = document.getElementById("calCycleOption4").value;
			calCycleStart = document.getElementById("calCycleStart").value;
			calCycleEndMode = document.getElementById("calCycleEndMode").value;
			calCycleEndDate = document.getElementById("calCycleEndDate").value;
			calCycleEndTimes = document.getElementById("calCycleEndTimes").value;
		}

		dojo.xhrPost({
			url: "questionaryAdd.do",
			form: "questionaryBasicForm",
			content: {
				type: document.getElementById("questionaryType").value, deadline: deadline,
				circleNo: circleNo,
				calCycleMsg: calCycleMsg,
				calCycleMode: calCycleMode,
				calCycleOption1: calCycleOption1,
				calCycleOption2: calCycleOption2,
				calCycleOption3: calCycleOption3,
				calCycleOption4: calCycleOption4,
				calCycleStart: calCycleStart,
				calCycleEndMode: calCycleEndMode,
				calCycleEndDate: calCycleEndDate,
				calCycleEndTimes: calCycleEndTimes
			},
			handleAs: "json",
			load: function(response, ioArgs) {
				if (response.returnMsg != null && response.returnMsg != "") {
					alert(response.returnMsg);
				}
				if (response.success) {
					if (questionary_dn == "") { //=====顯示「未發佈」清單=========
						document.getElementById("status").selectedIndex = 0;
						questionaryEdit(response.questionaryDn);
					} else {
						if (document.getElementById("pageId") && document.getElementById("pageId").value == "questionaryList") { //=====顯示「發布中」清單========
							document.getElementById("status").selectedIndex = 1;
							questionaryList();
						} else { //=====顯示該問卷編輯頁面=========
							questionaryEdit(response.questionaryDn);
						}
					}
					nbgDialogClose();
				}
			}
		});
	}
}
//====問卷刪除========
function questionaryDel(questionary_dn, name) {
	if (location.href.indexOf('cloudPortal.do') !== -1) {
		removeSweetAlertShow(name).then(result => {
			if (result.isConfirmed) {
				dojo.xhrPost({
					url: "questionaryDel.do",
					content: { dn: questionary_dn, type: document.getElementById("questionaryType").value },
					load: function(response, ioArgs) {
						$('#status').val($('#status').val()).trigger('change')
					},
				});
				//上面的load不知道為什麼，有時候會沒有成功的回傳，失敗也沒有，所以就不會執行，故延遲0.5秒後執行成功回傳
				setTimeout(()=>{
					$('#status').val($('#status').val()).trigger('change')
				},500)
			}
		})
		return
	}
	if (confirm(i18nGetMessage("event.view.questionaryDeleteConfirm", "確定要刪除？"))) {
		dojo.xhrPost({
			url: "questionaryDel.do",
			content: { dn: questionary_dn, type: document.getElementById("questionaryType").value },
			load: function(response, ioArgs) {
				dijit.byId("divQuestionaryContent").refresh();
			}
		});
	}
}
function questionaryNotification() {
	if (document.querySelectorAll('input[type="checkbox"]:checked').length > 0) {
		dojo.xhrPost({
			url: "questionaryNotification.do",
			form: "formNotification",
			handleAs: "json",
			load: function(response, ioArgs) {
				alert(response.msg);
				eipDialogClose();
			}
		});
	} else {
		alert(i18nGetMessage("event.view.questionaryNotificationMethodRequired", "至少需選擇一種稽催方式。"));
	}
}
//====會議取消========
function meetingDelChk(meeting_dn) {
	if (confirm(i18nGetMessage("event.view.questionaryCancelMeetingConfirm", "確定要取消會議？\n注意！會議資料將被刪除"))) {
		if (confirm(i18nGetMessage("event.view.questionaryRemoveTasksAndCalendarConfirm", "是否一並移除系統發給與會人員的待辦事項與行事曆紀錄？"))) {
			meetingDelAct(meeting_dn, 1);
		} else {
			meetingDelAct(meeting_dn, 0);
		}
	}
}
function meetingDelAct(meeting_dn, chk) {
	dojo.xhrPost({
		url: "questionaryDel.do",
		content: { dn: meeting_dn, chk: chk, type: "3" },
		load: function(response, ioArgs) {
			if (document.getElementById("calShowOptionForm")) {
				nbgDialogClose();
				calRefresh();
			} else {
				questionaryList();
			}
		}
	});
}
//====問卷複製========
function questionaryCopy(questionary_dn, name) {
	if (location.href.indexOf('cloudPortal.do') !== -1) {
		removeSweetAlertShow('', {
			title: i18nFormatMessage("event.view.questionaryCopyWithNameConfirm", "確定要複製「{0}」", name),
			iconHtml:'<div class="modal-icon warning-modal-icon"></div>',
		}).then(result => {
			if (result.isConfirmed) {
				dojo.xhrPost({
					url: "questionaryCopy.do",
					content: { dn: questionary_dn, type: document.getElementById("questionaryType").value },
					load: function(response, ioArgs) {
						document.getElementById("status").selectedIndex = 0;
						questionaryList();
					}
				});
			}
		})
		return
	}
	if (confirm(i18nGetMessage("event.view.questionaryCopyConfirm", "確定要複製？"))) {
		dojo.xhrPost({
			url: "questionaryCopy.do",
			content: { dn: questionary_dn, type: document.getElementById("questionaryType").value },
			load: function(response, ioArgs) {
				alert(response);
				document.getElementById("status").selectedIndex = 0;
				questionaryList();
			}
		});
	}
}
//====問卷歸入過期========
function questionaryHistory(questionary_dn) {
	if(location.href.indexOf('cloudPortal.do')!==-1){
		removeSweetAlertShow('',{
			title: i18nGetMessage("event.view.questionaryMoveToExpiredConfirm", "歸入過期之後，此問卷便只能查詢而不能再填寫，確定要歸入過期？"),
			iconHtml:'<div class="modal-icon warning-modal-icon"></div>',
		}).then(result => {
	        if (result.isConfirmed) {
	            dojo.xhrPost({
					url: "questionaryHistory.do",
					content: { questionaryDn: questionary_dn },
					load: function(response, ioArgs) {
						questionaryList();
					}
				});
	        }
	    })
		return
	}
	if (confirm(i18nGetMessage("event.view.questionaryMoveToExpiredConfirm", "歸入過期之後，此問卷便只能查詢而不能再填寫，確定要歸入過期？"))) {
		dojo.xhrPost({
			url: "questionaryHistory.do",
			content: { questionaryDn: questionary_dn },
			load: function(response, ioArgs) {
				questionaryList();
				alert(response);
			}
		});
	}
}
//====編輯問卷========
function questionaryEdit(q_dn) {
	var param = "?questionaryDn=" + q_dn + "&type=" + document.getElementById("questionaryType").value;
	dojoAjaxHref("questionaryEdit.do" + param, "divQuestionaryContent");
}
function memberImportForm(quota) {
	var dn = document.getElementById("questionaryDn").value;
	var shtml = "<p><a href='memberExport.do' target='_blank'>====&gt;&nbsp;格式範例文件下載&nbsp;&lt;====</a></p>";
	eipDialogPopup("fileUploadForm.do?uploadQuota=" + quota + "&otherParam=" + encodeURIComponent(dn) + "&shtml=" + encodeURIComponent(shtml) + "&jscript=memberImport('" + quota + "')", "匯入名單");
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
					questionaryEdit(dn);
				}
			});
		} else {
			alert("上傳檔案格式不符！\n請重新確認....");
		}
	}
}
function questionaryTargetForm(subject) {
	eipDialogPopup("questionaryTargetTree.do", "<span style='font-size:11pt'>" + subject + "</span>");
}
//=====(新)組織點選「發佈對象」========
function questionaryTargetAdd() {
	var orgCb = document.getElementsByName("orgChk");
	var shtml = "";
	for (var i = 0; i < orgCb.length; i++) {
		if (orgCb[i].checked) {
			var dn = orgCb[i].value.escape();
			if (document.getElementById("divTarget").innerHTML.indexOf(dn) < 0) {
				var target = document.getElementById(dn).value.escape();
				shtml += "<button type=\"button\" id=\"divTarget_" + dn + "\" onClick=\"questionaryTargetDel('" + dn + "')\" class=\"eipUserBtn\">" + target + "<img src=\"images/delete.gif\" style=\"position:absolute; top:5px; right:5px;\">";
				shtml += "<input type=\"hidden\" name=\"targetId\" value=\"\">";
				shtml += "<input type=\"hidden\" name=\"targetDn\" value=\"" + dn + "\">";
				shtml += "<input type=\"hidden\" name=\"targetName\" value=\"" + target + "\">";
				shtml += "<input type=\"hidden\" name=\"targetMail\" value=\"\">";
				shtml += "<input type=\"hidden\" id=\"targetAct_" + dn + "\" name=\"targetAct\" value=\"ADD\"></button>";
			} else {
				if (document.getElementById("divTarget_" + dn).style.display == "none") {
					document.getElementById("divTarget_" + dn).style.display = "";
					document.getElementById("targetAct_" + dn).value = "";
				}
			}
		}
	}
	document.getElementById("divTarget").innerHTML += shtml;
	eipDialogClose();
}
//====(新)刪除發佈對象====
function questionaryTargetDel(dn) {
	if (document.getElementById("targetAct_" + dn).value == "ADD") { //剛邀請就刪的直接整個拿掉
		var domParent = document.getElementById("divTarget");
		var domChild = document.getElementById("divTarget_" + dn);
		domParent.removeChild(domChild);
	} else { //已經儲存後續修改才刪除的先拿掉表面
		document.getElementById("divTarget_" + dn).style.display = "none";
		document.getElementById("targetAct_" + dn).value = "DEL";
	}
}
//=====點選組織節點 for 選「發佈對象」========
function questionaryMember(target) {
	var theDns = orgtreeChkAll3();	//====程式位於box_oregtree.js=======
	if (theDns) {
		dojo.xhrPost({
			url: "questionaryMemberAdd.do",
			content: { memberDn: theDns, questionaryDn: document.getElementById("questionaryDn").value },
			handleAs: "json",
			load: function(response, ioArgs) {
				if (response.returnMsg != null && response.returnMsg != "") {
					alert(response.returnMsg);
				}
				if (response.success) {
					eipDialogClose();
					if (dijit.byId("divTargetDisplay")) {
						dijit.byId("divTargetDisplay").refresh();
					} else {
						if (document.getElementById("questionaryEditForm")) {
							questionaryEdit(response.questionaryDn);
						} else {
							if (dijit.byId("nbgDialog").open)
								dijit.byId("nbgDialog").refresh();
						}
					}
				}
			}
		});
	}
}
//=====刪除發佈對象==========
function questionaryMemberDel(member_dn, obj) {
	if (location.href.indexOf('cloudPortal.do') !== -1) {
		dojo.xhrPost({
			url: "questionaryMemberDel.do",
			content: { memberDn: member_dn, questionaryDn: document.getElementById("questionaryDn").value },
			handleAs: "json",
			load: function(response, ioArgs) {
				if (response.success) { }
			}
		});
		$(obj).parents('.grey-box').eq(0).remove()
		return
	}
	dojo.xhrPost({
		url: "questionaryMemberDel.do",
		content: { memberDn: member_dn, questionaryDn: document.getElementById("questionaryDn").value },
		handleAs: "json",
		load: function(response, ioArgs) {
			if (response.success) {
				eipDialogClose();
				if (dijit.byId("divTargetDisplay")) {
					dijit.byId("divTargetDisplay").refresh();
				} else {
					if (document.getElementById("questionaryEditForm")) {
						questionaryEdit(response.questionaryDn);
					} else {
						if (dijit.byId("nbgDialog").open)
							dijit.byId("nbgDialog").refresh();
					}
				}
			}
		}
	});
}
//====填寫問卷========
function questionaryInputForm(ques_dn, type,print='', title='') {
	if(type == "3"){
		if(location.href.indexOf('cloudPortal.do') !== -1){
			dialogShow("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type, i18nGetMessage("event.view.questionaryReplyMeetingNotice", "回覆會議通知"));
		}else{
			eipDialogPopup("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type, i18nGetMessage("event.view.questionaryReplyMeetingNotice", "回覆會議通知"));
		}
	}else{
		try{
			if(dijit.byId("eipDialog").open)
				eipDialogClose();
			if(dijit.byId("nbgDialog").open)
				nbgDialogClose();
		}catch(e){
			console.log(e);
		}
		var positionX = (document.body.offsetWidth - 680) / 2;
		if(location.href.indexOf('cloudPortal.do') !== -1){
			if(print !== ''){
				window.open("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type+"&print="+print)
			}else{
				dojoAjaxHref("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type);
			}
		}else{
			var popupTitle = title ? title : i18nGetMessage("event.view.questionaryFillResponseSurvey", "填寫回覆調查");
			popupForm("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type, popupTitle, 680, positionX, 50, 1);
		}
	}
}
//====問卷預覽列印========
function questionaryInputPrint(ques_dn, type) {
	window.open("questionaryInputPrint.do?questionaryDn=" + ques_dn + "&type=" + type, "預覽列印");
}
//====問卷預覽========
function questionaryInputFormView(ques_dn, type) {
	if(location.href.indexOf('cloudPortal.do')!==-1){
		dialogShow("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type + "&preview=true", i18nGetMessage("event.view.questionaryContentView", "內容檢視"), "modal-xl")
		return
	}
	if (type == "3") {
		eipDialogPopup("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type, i18nGetMessage("event.view.questionaryViewMeetingNotice", "檢視會議通知"));
	} else {
		var positionX = (document.body.offsetWidth - 680) / 2;
		popupForm("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type + "&preview=true", i18nGetMessage("event.view.questionaryContentView", "內容檢視"), 680, positionX, 50, 1);
	}
}
//====問卷複選限制========
function questionaryLimitCheck(name, max) {
	var cb = document.getElementsByName(name);
	var ck = 0;
	for (var i = 0; i < cb.length; i++) {
		if (cb[i].checked)
			ck++;
	}
	if (ck < max) {
		for (var i = 0; i < cb.length; i++) {
			if (cb[i].checked == false)
				cb[i].disabled = false;
		}
	} else {
		for (var i = 0; i < cb.length; i++) {
			if (cb[i].checked == false)
				cb[i].disabled = true;
		}
	}
}
function applyRealTimeSave() {
	dojo.xhrPost({
		url: "questionaryRealTimeSave.do",
		form: "questionaryApplyForm",
		load: function(response, ioArgs) {

		}
	});
}
//====送出填寫結果========
function questionaryInput(dn, type, userId, random, messages) {
	var theFieldNames = document.getElementsByName("fieldName");
	var theFieldTypes = document.getElementsByName("fieldType");
	var theFieldRequires = document.getElementsByName("fieldRequire");
	var theFieldSorts = document.getElementsByName("fieldSort");
	var votesMins = document.getElementsByName("votesMin");
	var bPass = true;
	var kvStr = {};
	messages = messages || {};
	var busyMessage = messages.busy || "系統忙碌中，請稍後再試。";
	var fileRequiredMessage = messages.fileRequired || "「問題{0}」請上傳檔案。";
	var answerRequiredMessage = messages.answerRequired || "請輸入「問題{0}」。";
	var votesMinMessage = messages.votesMin || "問題{0}填答項目不足。";
	if (theFieldNames.length == 0) {
		alert(busyMessage);
		return;
	}
	for (i = 0; i < theFieldNames.length; i++) {
		var key = "ans" + theFieldSorts[i].value;
		if (document.getElementById("divEnabled_" + theFieldNames[i].value) && document.getElementById("divEnabled_" + theFieldNames[i].value).style.display == "none") {
			kvStr[key] = "";
		} else {
			if (type == '9' && theFieldTypes[i].value == "0") {
				if (theFieldRequires[i].value == "1" && !document.getElementById("divAttachment" + theFieldSorts[i].value).hasChildNodes()) {
					alert(fileRequiredMessage.replace("{0}", theFieldSorts[i].value));
					bPass = false;
					break;
				} else {
					var fileImages = document.getElementsByName("fileImages" + theFieldSorts[i].value);
					var realImages = document.getElementsByName("realImages" + theFieldSorts[i].value);
					var attachments = "";
					if (fileImages.length > 0) {
						for (var f = 0; f < fileImages.length; f++) {
							attachments += ",<file name=\"" + fileImages[f].value + "\" realname=\"" + realImages[f].value + "\"/>";
						}
						attachments = attachments.substring(1);
					}
					kvStr[key] = attachments;
				}
			} else if (theFieldTypes[i].value == "1" || theFieldTypes[i].value == "2") {
				//====若是text或textarea========
				if (theFieldRequires[i].value == "1" && document.getElementById(theFieldNames[i].value).value == "") {
					alert(answerRequiredMessage.replace("{0}", theFieldSorts[i].value));
					bPass = false;
					break;
				} else {
					kvStr[key] = document.getElementById(theFieldNames[i].value).value.replace(/,/g, "，");
				}
			} else if (theFieldTypes[i].value == "3") {
				//====若是radio========
				var theRadios = document.getElementsByName(theFieldNames[i].value);
				var theRadioValue = "";
				for (j = 0; j < theRadios.length; j++) {
					if (theRadios[j].checked) {
						if (theRadios[j].value.indexOf("~~OTHER") != 0) {
							//====一般選項========
							theRadioValue = theRadios[j].value;
						} else if (theRadios[j].value == "~~OTHER") {
							//====標準[其他]選項========
							var theOtherText = document.getElementById(theFieldNames[i].value + "_other");
							theRadioValue = "其他：" + theOtherText.value.replace(/,/g, "，");
						} else {
							//====非標準[其他]選項========
							var theOtherText = document.getElementById(theFieldNames[i].value + "_other");
							theRadioValue = theRadios[j].value.substring(7) + theOtherText.value.replace(/,/g, "，");
						}
					}
				}
				if (theFieldRequires[i].value == "1" && theRadioValue == "") {
					alert(answerRequiredMessage.replace("{0}", theFieldSorts[i].value));
					bPass = false;
					break;
				} else {
					kvStr[key] = theRadioValue;
				}
			} else if (theFieldTypes[i].value == "4") {
				//====若是checkbox========
				var theCheckboxs = document.getElementsByName(theFieldNames[i].value);
				var theCheckboxValue = "";
				var theCheckboxCount = 0;
				for (j = 0; j < theCheckboxs.length; j++) {
					if (theCheckboxs[j].checked) {
						if (theCheckboxs[j].value.indexOf("~~OTHER") != 0) {
							//====一般選項========
							theCheckboxValue += theCheckboxs[j].value.replace(/(?<=\d),(?=\d)/g, "").replace(/,/g, "，") + ",";
						} else if (theCheckboxs[j].value == "~~OTHER") {
							//====標準[其他]選項========
							var theOtherText = document.getElementById(theFieldNames[i].value + "_other");
							theCheckboxValue += "其他：" + theOtherText.value.replace(/,/g, "，");
						} else {
							//====非標準[其他]選項========
							var theOtherText = document.getElementById(theFieldNames[i].value + "_other");
							theCheckboxValue = theCheckboxs[j].value.substring(7) + theOtherText.value.replace(/,/g, "，");
						}
						theCheckboxCount++;
					}
				}
				if (votesMins[i] != null && votesMins[i].value > theCheckboxCount) {
					alert(votesMinMessage.replace("{0}", theFieldSorts[i].value));
					bPass = false;
					break;
				} else if (theFieldRequires[i].value == "1" && theCheckboxValue == "") {
					alert(answerRequiredMessage.replace("{0}", theFieldSorts[i].value));
					bPass = false;
					break;
				} else {
					kvStr[key] = theCheckboxValue;
				}
			} else if (theFieldTypes[i].value == "5") {
				//====若是select========
				var theFieldValue = document.getElementById(theFieldNames[i].value).value;
				if (theFieldValue == "~~OTHER") {
					theFieldValue = "其他";
				} else if (theFieldValue.indexOf("~~OTHER") == 0) {
					theFieldValue = theFieldValue.substring(7, theFieldValue.length);
				}
				kvStr[key] = theFieldValue;
			} else if (theFieldTypes[i].value == "6") {
				if (document.getElementById(theFieldNames[i].value)) {
					kvStr[key] = document.getElementById(theFieldNames[i].value).value;
				} else {
					var theRadios = document.getElementsByName(theFieldNames[i].value);
					var theRadioValue = "";
					for (j = 0; j < theRadios.length; j++) {
						if (theRadios[j].checked)
							theRadioValue = theRadios[j].value;
					}
					kvStr[key] = theRadioValue;
				}
			} else if (theFieldTypes[i].value == "8") {
				// 標準版 檔案上傳
				if (theFieldRequires[i].value == "1" && !document.getElementById("divAttachment" + theFieldSorts[i].value).hasChildNodes()) {
					alert(fileRequiredMessage.replace("{0}", theFieldSorts[i].value));
					bPass = false;
					break;
				} else {
					var fileImages = document.getElementsByName("fileImages" + theFieldSorts[i].value);
					var realImages = document.getElementsByName("realImages" + theFieldSorts[i].value);
					var attachments = "";
					if (fileImages.length > 0) {
						for (var f = 0; f < fileImages.length; f++) {
							attachments += ",<file name=\"" + fileImages[f].value + "\" realname=\"" + realImages[f].value + "\" />";
						}
						attachments = attachments.substring(1);
					}
					kvStr[key] = attachments;
				}
			}
		}
	}
	if (bPass) {
		var theBtn = document.getElementById("questionaryInputFormBtn");
		theBtn.disabled = true;
		kvStr["questionaryDn"] = dn;
		kvStr["type"] = type;
		var url = "questionaryInput.do";
		if (userId) {
			kvStr["userId"] = userId;
			kvStr["random"] = random ? random : 0;
			url = "questionaryResultMdy.do";
		}
		
		dojo.xhrPost({
			url: url,
			content: kvStr,
			handleAs: "json",
			load: function(response, ioArgs) {
				if (response.returnMsg != null && response.returnMsg != "") {
					alert(response.returnMsg);
					theBtn.disabled = false;
				}
				if(location.href.indexOf("cloudPortal.do")!==-1){
					document.getElementById("btnHistoryBack").click();
				}else{
					if (response.success && (!document.getElementById("default") || (document.getElementById("default") && document.getElementById("default").checked))) {
						closeWindow(1);
					}
					dijit.byId("divQuestionaryContent").refresh();
				}
			}
		});
	}
}
//====活動報名列印簽到表========
function questionaryPrint(dn, windowName) {
	window.open("questionaryPrint.do?dn=" + dn, windowName || "活動報名簽到表", "left=100,top100,width=850,height=600,resizable=yes,scrollbars=yes");
}
function questionaryMyRecord(quesDn, typeId) {
	dojoAjaxHref("questionaryMyRecord.do?quesDn=" + quesDn + "&typeId=" + typeId, "divQuestionaryContent");
}
//====查看問卷結果========
function questionaryResult(ques_dn) {
	dojoAjaxHref("questionaryResult.do?questionaryDn=" + ques_dn + "&type=" + document.getElementById("questionaryType").value, "divQuestionaryContent");
}
function questionaryResultSearch() {
	dojoAjaxHref("questionaryResult.do?" + dojo.formToQuery("questionaryResultListForm") + "&type=" + document.getElementById("questionaryType").value, "divQuestionaryContent");
}
function questioneryResultSelectAll() {
	var cbs = document.getElementsByName("resultDel");
	if (document.getElementById("cbSelectAll").checked) {
		for (i = 0; i < cbs.length; i++) {
			cbs[i].checked = true;
		}
	} else {
		for (i = 0; i < cbs.length; i++) {
			cbs[i].checked = false;
		}
	}
}
//====匯入問卷結果========
function questionaryResultImportPop(dn) {
	var shtml = "<p><a href='questionaryDataExport.do?questionaryDn=" + dn + "&chk=0' target='_blank'>====&gt;&nbsp;" + i18nGetMessage("event.view.questionaryImportFormatDownload", "匯入格式下載") + "&nbsp;&lt;====</a></p>";
	eipDialogPopup("fileUploadForm.do?uploadQuota=1&otherParam=" + encodeURIComponent(dn) + "&shtml=" + encodeURIComponent(shtml) + "&jscript=questionaryResultImport('1')", i18nGetMessage("event.view.importResults", "匯入結果"));
}
function questionaryResultImport(quota) {
	var fileName = document.getElementById("filename");
	if (fileName.value == "") {
		alert(i18nGetMessage("event.view.questionarySelectUploadFile", "請選擇檔案上傳。"));
	} else {
		var lastIndex = fileName.value.lastIndexOf(".");
		var fileType = fileName.value.substring(lastIndex + 1).toLowerCase();
		if (fileType == 'csv') {
			var dn = document.getElementById("param").value;
			document.getElementById("showZone").innerHTML = "<img src='images/bar.gif'>";
			document.getElementById("uploadBtn").value = i18nGetMessage("event.view.questionaryImporting", "匯入中...");
			document.getElementById("uploadBtn").disabled = true;
			dojo.io.iframe.send({
				form: "uploadForm",
				url: "questionaryResultImport.do?uploadQuota=" + quota + "&param=" + encodeURIComponent(dn),
				handleAs: "html", //response type from the server
				handle: function(response, ioArgs) {

				}
			});
		} else {
			alert(i18nGetMessage("event.view.questionaryInvalidUploadFormat", "上傳檔案格式不符！\n請重新確認...."));
		}
	}
}
//====查看問卷未填寫人========
function questionaryResultNot(ques_dn, status, questionaryType="nomal") {
	if(location.href.indexOf('cloudPortal.do') != -1){
		var shtml = "";
		if(status == "2"){
			var btn1 = document.createElement("button");
			btn1.setAttribute("type", "button");
			btn1.setAttribute("class", "btn");
			btn1.setAttribute("id", "dialogModal");
			btn1.setAttribute("onClick", "questionaryResultNot('" + ques_dn + "')");
			var text1 = document.createTextNode(i18nGetMessage("event.view.questionaryRefresh", "重整"));
			btn1.appendChild(text1);
			shtml += btn1.outerHTML;
			var btn2 = document.createElement("button");
			btn2.setAttribute("type", "button");
			btn2.setAttribute("class", "btn correct-btn");
			btn2.setAttribute("id", "dialogModal");
			btn2.setAttribute("onClick", "dialogShow('questionaryNotificationForm.do?ques_dn=" + ques_dn + "','" + i18nGetMessage("event.view.questionarySelectNotificationMethod", "選擇稽催方式") + "','modal-sm','','questionaryNotification()')");
			var text2 = document.createTextNode(i18nGetMessage("event.view.questionaryNotification", "通知"));
			btn2.appendChild(text2);
			shtml += btn2.outerHTML;
		}
		dialogShow("questionaryResultNot.do?questionaryDn=" + ques_dn + "&type=" + document.getElementById("questionaryType").value, questionaryType==="test" ? "未通過測驗" : i18nGetMessage("event.view.questionaryViewNonRespondents", "查看未填寫人"), "modal-lg", "", "", shtml);
		return;
	}
	nbgDialogPopup("questionaryResultNot.do?questionaryDn=" + ques_dn + "&type=" + document.getElementById("questionaryType").value, i18nGetMessage("event.view.questionaryViewNonRespondents", "查看未填寫人"));
}
//====開放即時票選結果========
function questionaryResultOpen(ques_dn) {
	dojo.xhrPost({
		url: "questionaryResultOpen.do",
		content: { quesDn: ques_dn },
		load: function(response, ioArgs) {
			questionaryList();
		}
	});
}
//====刪除問卷結果========
function questionaryResultDel(userId, random) {
	if(location.href.indexOf('cloudPortal.do')!==-1){
		removeSweetAlertShow('', { title: i18nGetMessage("event.view.questionaryDeleteResultConfirmCloud", "確定要刪除嗎?") }).then(result => {
	        if (result.isConfirmed) {
	            var dn = document.getElementById("questionaryDn").value;
				dojo.xhrPost({
					url: "questionaryResultDel.do",
					form: "questionaryResultListForm",
					content: { userId: userId, random: random, questionaryDn: dn },
					load: function(response, ioArgs) {
						questionaryResult(dn)
					}
				});
	        }
	    })
	    return
	}
	if (confirm(i18nGetMessage("event.view.questionaryDeleteResultConfirm", "確定要刪除結果？"))) {
		if (!random || random == "" || random == undefined) {
			random = 0;
		}
		var dn = document.getElementById("questionaryDn").value;
		dojo.xhrPost({
			url: "questionaryResultDel.do",
			form: "questionaryResultListForm",
			content: { userId: userId, random: random, questionaryDn: dn },
			load: function(response, ioArgs) {
				dijit.byId("divQuestionaryContent").refresh();
			}
		});
	}
}
//====取消報名結果========
function activityResultDel(userId, dn, confirmMessage) {
	confirmMessage = confirmMessage || "確定要取消報名？";
	if(location.href.indexOf('cloudPortal.do')!==-1){
		removeSweetAlertShow('',{title: confirmMessage}).then(result => {
	        if (result.isConfirmed) {
				dojo.xhrPost({
					url: "questionaryResultDel.do",
					content: { userId: userId, random: 0, questionaryDn: dn },
					load: function(response, ioArgs) {
	                    questionaryIndex(questionAryMgr, "2");
					}
				});
	        }
	    });
	    return;
	}
	if (confirm(confirmMessage)) {
		dojo.xhrPost({
			url: "questionaryResultDel.do",
			content: { userId: userId, random: 0, questionaryDn: dn },
			load: function(response, ioArgs) {
				closeWindow(1);
			}
		});
	}
}
//====修改問卷結果========
function questionaryResultView(userId, random) {
	if (!random || random == "" || random == undefined) {
		random = 0;
	}
	var dn = document.getElementById("questionaryDn").value;
	var type = document.getElementById("questionaryType").value;
	var positionX = (document.body.offsetWidth - 680) / 2;
	if(location.href.indexOf('cloudPortal.do')!==-1){
		dialogShow("questionaryInputForm.do?questionaryDn=" + encodeURIComponent(dn) + "&userId=" + userId + "&type=" + type + "&random=" + random, i18nGetMessage("event.view.questionaryModifyResult", "修改結果"), "modal-xl");
		return
	}
	popupForm("questionaryInputForm.do?questionaryDn=" + encodeURIComponent(dn) + "&userId=" + userId + "&type=" + type + "&random=" + random, i18nGetMessage("event.view.questionaryModifyResult", "修改結果"), 680, positionX, 50, 1);
}
//====即時投票結果========
function questionaryResultRealTime(ques_dn, type) {
	if(location.href.indexOf("cloudPortal.do")!==-1){
		dialogShow("questionaryCountForm.do?questionaryDn=" + ques_dn + "&type=" + type, i18nGetMessage("event.view.questionaryCurrentVoteResults", "目前投票結果"), "modal-lg");
	}else{
		eipDialogPopup("questionaryCountForm.do?questionaryDn=" + ques_dn + "&type=" + type, i18nGetMessage("event.view.questionaryCurrentVoteResults", "目前投票結果"));
	}
}
//====問卷統計========
function questionaryCountForm(ques_dn) {
	if(location.href.indexOf('cloudPortal.do')!==-1){
		dialogShow("questionaryCountForm.do?questionaryDn=" + ques_dn, i18nGetMessage("event.view.questionarySelectQuestionToStatistics", "請勾選欲統計的題目"), "modal-lg")
		return
	}
	eipDialogPopup("questionaryCountForm.do?questionaryDn=" + ques_dn, i18nGetMessage("event.view.questionarySelectQuestionToStatistics", "請勾選欲統計的題目"));
}
function questionsSelectAll() {
	var questions = document.getElementsByName("field");
	if (document.getElementById("checkAllBox").checked) {
		for (var i = 0; i < questions.length; i++) {
			questions[i].checked = true;
		}
	} else {
		for (var i = 0; i < questions.length; i++) {
			questions[i].checked = false;
		}
	}
}
//====「確定」統計========
function questionaryCount(ques_dn) {
	var theField = document.getElementsByName("field");
	var theFieldOu = "";
	var bPass = false;
	for (i = 0; i < theField.length; i++) {
		if (theField[i].checked) {
			bPass = true;
			theFieldOu += theField[i].value + ",";
		}
	}
	if (bPass) {
		if(location.href.indexOf('cloudPortal.do')!==-1){
			window.open("questionaryCount.do?questionaryDn=" + ques_dn + "&fieldOu=" + theFieldOu + "&type=" + document.getElementById("questionaryType").value+"&new=yes", i18nGetMessage("event.view.questionaryStatisticsAnalysisResult", "統計分析結果"), "left=100,top100,width=960,height=540,resizable=yes,scrollbars=yes");
			return
		}
		var win = window.open("questionaryCount.do?questionaryDn=" + ques_dn + "&fieldOu=" + theFieldOu + "&type=" + document.getElementById("questionaryType").value, i18nGetMessage("event.view.questionaryStatisticsAnalysisResult", "統計分析結果"), "left=100,top100,width=960,height=540,resizable=yes,scrollbars=yes");
	}
}
//====「確定」統計for會議通知========
function meetingCount(ques_dn) {
	var theFieldOu = document.getElementById("meetingField").value;
	var win = window.open("questionaryCount.do?questionaryDn=" + ques_dn + "&fieldOu=" + theFieldOu + "&type=" + document.getElementById("questionaryType").value, i18nGetMessage("event.view.questionaryStatisticsAnalysisResult", "統計分析結果"), "left=100,top100,width=720,height=540,resizable=yes,scrollbars=yes");
}
//====匯出資料成csv檔案========
function questionaryDataExport(ques_dn) {
	window.open("questionaryDataExport.do?questionaryDn=" + ques_dn);
}
//====從行事曆「新增會議邀請」========
function meetingAddForm(time, date) {
	if(document.getElementById("dialogModal")){
		dialogShow("meetingEdit.do?initDate=" + date + "&initTime=" + time, i18nGetMessage("event.view.questionaryEditMeetingInvitation", "編輯會議邀請"));
	}else{
		nbgDialogPopup("meetingEdit.do?initDate=" + date + "&initTime=" + time, i18nGetMessage("event.view.questionaryEditMeetingInvitation", "編輯會議邀請"));
		dijit.byId("nbgDialog").destroyDescendants();
	}
}
//====點選「新增會議邀請單」========
function meetingEdit(ques_dn) {
	if(document.getElementById("dialogModal")){
		dialogShow("meetingEdit.do?questionaryDn=" + encodeURIComponent(ques_dn), i18nGetMessage("event.view.questionaryEditMeetingInvitation", "編輯會議邀請"));
	}else{
		nbgDialogPopup("meetingEdit.do?questionaryDn=" + encodeURIComponent(ques_dn), i18nGetMessage("event.view.questionaryEditMeetingInvitationForm", "編輯會議邀請單"));
	}
}
//====點選「確定新增」會議通知單========
function meetingSave(release) {
	var nowDate = document.getElementById("nowDate").value;
	var history = document.getElementById("deadlineDate").value + " " + document.getElementById("deadlineTime").value + ":00";
	var meetingDate = document.getElementById("meetingDate").value;
	/*
	alert("nowDate..."+nowDate);
	alert("history..."+history);
	alert("meetingDate..."+meetingDate);
	alert("nowDate<meetingDate..."+nowDate<meetingDate);
	alert("nowDate<history..."+nowDate<history);
	alert("history<meetingDate..."+history<meetingDate);
	*/
	var sTime = document.getElementById("meetingST").value;
	var eTime = document.getElementById("meetingET").value;
	var room = document.getElementById("room").value;
	var theVedioMeeting = (document.getElementById("vedioMeeting") && document.getElementById("vedioMeeting").checked) ? "1" : "0";

	if (document.getElementById("title").value == "") {
		alert(i18nGetMessage("event.view.questionaryRequiredTitle", "請輸入「標題」"));
	} else if (document.getElementById("meetingDate").value == "") {
		alert(i18nGetMessage("event.view.questionaryRequiredMeetingDate", "請輸入「會議日期」"));
	} else if (document.getElementById("deadlineDate").value == "") {
		alert(i18nGetMessage("event.view.questionaryRequiredDeadlineDate", "請輸入「期限」日期"));
	} else if (document.getElementById("deadlineTime").value == "") {
		alert(i18nGetMessage("event.view.questionaryRequiredDeadlineTime", "請輸入「期限」時間"));
	} else {
		var isPass = true;
		if (release == "true") {
			if (document.getElementById("selectValue") && document.getElementById("selectValue").checked == true) {
				if (document.getElementById("asset").value.replace(/[\s　]+/g, "") == "") {
					alert(i18nGetMessage("event.view.questionarySelectMeetingPlace", "請挑選「會議地點」"));
					isPass = false;
				} else {
					var asset = document.getElementById("asset").value.split(":");
					document.getElementById("assetLimit").value = asset[2];
					if (checkTimeLimit(document.getElementById("meetingDate").value) == false) {
						alert(i18nGetMessage("event.view.questionaryBookingLimitDateExceeded", "超出了可預約的限制日期！"));
						isPass = false;
					} else {
						var timeS = document.getElementById("viewTS").value;
						var timeE = document.getElementById("viewTE").value;
						var temp = sTime.split(":");
						var tsh = temp[0];
						var tsm = temp[1];
						temp = eTime.split(":");
						var teh = temp[0];
						var tem = temp[1];
						var chk1 = ((tsh * 6) + (tsm / 10)) * 10;
						if ((teh + tem) == "0000") teh = 24;
						var chk2 = ((teh * 6) + (tem / 10)) * 10;
						if ((timeS * 60) > chk1 || (timeE * 60) < chk2) {
							alert(i18nGetMessage("event.view.questionaryBookingTimeExceeded", "預約登記的時段超出了可預約時段！"));
							isPass = false;
						} else if (chk2 - chk1 < 30) {
							alert(i18nGetMessage("event.view.questionaryMeetingRoomBookingMinimumDuration", "會議室預約登記的時段至少要半小時以上！"));
							isPass = false;
						}
					}
				}
			} else {
				if (room.replace(/[\s　]+/g, "") == "") {
					alert(i18nGetMessage("event.view.questionaryRequiredMeetingPlace", "請輸入「會議地點」"));
					isPass = false;
				}
			}
			if (isPass) {
				if (document.getElementById("contactPhone").value == "") {
					alert(i18nGetMessage("event.view.questionaryRequiredMeetingContactPhone", "請輸入「聯絡電話」"));
					isPass = false;
				} else if (document.getElementById("chairmanName").value == "") {
					alert(i18nGetMessage("event.view.questionarySelectChairman", "請選擇「主席」"));
					isPass = false;
				} else if (document.getElementById("contactName").value == "") {
					alert(i18nGetMessage("event.view.questionarySelectContact", "請選擇「聯絡人」"));
					isPass = false;
				} else if (document.getElementsByName("memberName").length == 0) {
					alert(i18nGetMessage("event.view.questionarySelectMeetingMembers", "請選擇「出列席人員」"));
					isPass = false;
				} else if (sTime >= eTime) {
					alert(i18nGetMessage("event.view.questionaryMeetingTimeInvalid", "「會議時間」有誤，「結束時間」應大於「起始時間」"));
					isPass = false;
				} else if (nowDate > meetingDate) {
					alert(i18nGetMessage("event.view.questionaryMeetingDateFuture", "「會議日期」必須是未來日期，請重新輸入"));
					isPass = false;
				} else if (nowDate > history) {
					alert(i18nGetMessage("event.view.questionaryNoticeDeadlineFuture", "「通知期限」必須是未來日期，請重新輸入"));
					isPass = false;
				}
			}
		}
		if (isPass) {
			document.getElementById("divBtn").style.display = "none";
			document.getElementById("divMsg").style.display = "";
			dojo.xhrPost({
				url: "meetingSave.do",
				form: "meetingEditForm",
				content: {
					meetingDate: meetingDate, sTime: sTime, eTime: eTime,
					history: history, publish: release, vedioMeeting: theVedioMeeting
				},
				load: function(response, ioArgs) {
					var param = response.split(";");
					alert(param[0]);
					if (param[0] == "儲存成功") {
						meetingEdit(param[1]);
						questionaryList();
					} else if (param[0] == "發布成功") {
						if (document.getElementById("status")) {
							document.getElementById("status").selectedIndex = 1;
							questionaryList();
						} else {
							calRefresh();
						}
						if(document.getElementById("dialogModal")){
							dialogHide();
						}else{
							nbgDialogClose();
						}
					} else {
						document.getElementById("divBtn").style.display = "";
						document.getElementById("divMsg").style.display = "none";
					}
				}
			});
		}
	}
}
//====變更會議時間地點====
function switchAction(key) {
	if (key == 0) {
		dijit.byId("meetingDate").setDisabled(false);
		dijit.byId("meetingST").setDisabled(false);
		dijit.byId("meetingET").setDisabled(false);
		document.getElementById("assetType").disabled = false;
		document.getElementById("asset").disabled = false;
		document.getElementById("btnSpan").innerHTML = "<input type=\"button\" value=\"" + i18nGetMessage("event.view.questionaryCancelChange", "取消變更") + "\" onClick=\"switchAction(1)\">";
	} else {
		dijit.byId("meetingDate").setDisabled(true);
		dijit.byId("meetingST").setDisabled(true);
		dijit.byId("meetingET").setDisabled(true);
		document.getElementById("assetType").disabled = true;
		document.getElementById("asset").disabled = true;
		document.getElementById("btnSpan").innerHTML = "<input type=\"button\" value=\"" + i18nGetMessage("event.view.questionaryChangeMeetingTimePlace", "變更開會時間地點") + "\" onClick=\"switchAction(0)\">";
	}
}
function disableFalse() {
	dijit.byId("meetingDate").setDisabled(false);
	dijit.byId("meetingST").setDisabled(false);
	dijit.byId("meetingET").setDisabled(false);
	document.getElementById("assetType").disabled = false;
	document.getElementById("asset").disabled = false;
	document.getElementById("btnSpan").innerHTML = "";
}
//====顯示上傳介面===========
function meetingUploadForm(quota) {
	if(typeof dialogShow2 == "function" && document.getElementById("dialogBody2")){
		// 20250722 新版行事曆-新增會議通知單，上傳檔案後hidePopupLayer造成新增會議通知單用的dialog一起關閉
		// 照hidePopupLayer邏輯，dialogShow後要使用dialogShow2
		dialogShow2("fileUploadForm.do?uploadQuota=" + quota + "&jscript=eipFileUpload('meetingUpload','" + quota + "')", i18nGetMessage("event.view.questionaryUploadAttachment", "上傳檔案附件"));
	} else{
		eipDialogPopup("fileUploadForm.do?uploadQuota=" + quota + "&jscript=eipFileUpload('meetingUpload','" + quota + "')", i18nGetMessage("event.view.questionaryUploadAttachment", "上傳檔案附件"));
	}
}
//====點選組織節點 for 選「主席」========
function meetingChairmanOption(org_type, org_name, org_dn) {
	if (org_type != "PERSON") {
		//====點選非人=====
		alert(i18nGetMessage("event.view.questionarySelectPersonAsChairman", "請選擇「人員」為「主席」。"));
	} else {
		document.getElementById("chairmanDn").value = org_dn;
		document.getElementById("chairmanName").value = org_name;
		eipDialogClose();
	}
}
//====點選組織節點 for 選「紀錄」========
function meetingRecordOption(org_type, org_name, org_dn) {
	if (org_type != "PERSON") {
		//====點選非人=====
		alert(i18nGetMessage("event.view.questionarySelectPersonAsRecord", "請選擇「人員」為「紀錄」。"));
	} else {
		document.getElementById("recordDn").value = org_dn;
		document.getElementById("recordName").value = org_name;
		eipDialogClose();
	}
}
//====點選組織節點 for 選「聯絡人」========
function meetingContactOption(org_type, org_name, org_dn) {
	if (org_type != "PERSON") {
		//====點選非人=====
		alert(i18nGetMessage("event.view.questionarySelectPersonAsContact", "請選擇「人員」為「聯絡人」。"));
	} else {
		document.getElementById("contactDn").value = org_dn;
		document.getElementById("contactName").value = org_name;
		//===取得聯絡人電話========
		dojo.xhrPost({
			url: "meetingContactTel.do",
			content: { contactDn: org_dn },
			load: function(response, ioArgs) {
				eipDialogClose();
				var arr = response.split("^$");
				document.getElementById("contactPhone").value = arr[1];
			}
		});
	}
}
//=====點選組織節點 for 選「會議成員」========
function meetingMember() {
	var orgCb = document.getElementsByName("orgChk");
	var shtml = "";
	for (var i = 0; i < orgCb.length; i++) {
		if(orgCb[i].classList.contains("isOu") && orgCb[i].checked){
			alert(i18nGetMessage("event.view.questionaryCannotSelectUnit", "不可選擇單位"));
			orgCb[i].focus();
			return false;
		}
	}
	for (var i = 0; i < orgCb.length; i++) {
		if (orgCb[i].checked) {
			var dn = orgCb[i].value.escape();
			
			if (document.getElementById("divMeetingMembers").innerHTML.indexOf(dn) < 0) {
				var target = document.getElementById(dn).value.escape();
				shtml += "<button type=\"button\" id=\"btnMember_" + dn + "\" onClick=\"meetingMemberDel('" + dn + "')\" class=\"eipUserBtn\"" + (orgCb[i].className == "isGroup" ? "style=\"background:url('images/tree/group.png') no-repeat 5px 50%/18px 18px;\"" : "") + ">" + target + "<img src=\"images/delete.gif\" style=\"position:absolute; top:5px; right:5px;\">";
				shtml += "<input type=\"hidden\" name=\"memberDn\" value=\"" + dn + "\"><input type=\"hidden\" name=\"memberName\" value=\"" + target + "\">";
				shtml += "<input type=\"hidden\" id=\"memberAct_" + dn + "\" name=\"memberAct\" value=\"ADD\"></button>";
			} else {
				if (document.getElementById("btnMember_" + dn).style.display == "none") {
					document.getElementById("btnMember_" + dn).style.display = "";
					document.getElementById("memberAct_" + dn).value = "";
				}
			}
		}
	}
	document.getElementById("divMeetingMembers").innerHTML += shtml;
	eipDialogClose();
}
//=====刪除「會議成員」========
function meetingMemberDel(dn) {
	if (document.getElementById("memberAct_" + dn).value == "ADD") { //剛邀請就刪的直接整個拿掉
		var domParent = document.getElementById("divMeetingMembers");
		var domChild = document.getElementById("btnMember_" + dn);
		domParent.removeChild(domChild);
	} else { //已經儲存後續修改才刪除的先拿掉表面
		document.getElementById("btnMember_" + dn).style.display = "none";
		document.getElementById("memberAct_" + dn).value = "DEL";
	}
}
function meetingVedioMeetingChk() {
	if (document.getElementById("vedioMeeting").checked == true) {
		document.getElementById("room").value = "視訊會議";
		document.getElementById("room").disabled = true;
	} else {
		document.getElementById("room").value = "";
		document.getElementById("room").disabled = false;
	}
}
function meetingSaveLess(linkDn) {
	var history = document.getElementById("deadlineDate").value + " " + document.getElementById("deadlineTime").value + ":00";
	var meetingDate = document.getElementById("meetingDate").value;

	if (document.getElementById("title").value == "") {
		alert("請輸入「標題」。");
	} else {
		dojo.xhrPost({
			url: "meetingSave.do",
			form: "meetingEditForm",
			content: {
				meetingDate: meetingDate, sTime: document.getElementById("meetingST").value, eTime: document.getElementById("meetingET").value,
				type: document.getElementById("questionaryType").value, history: history, publish: 'false', vedioMeeting: '0'
			},
			load: function(response, ioArgs) {
				var param = response.split(";");
				document.getElementById("questionaryDn").value = param[1];
				questionaryLink(linkDn);
			}
		});
	}
}
function meetingWeekView(date) {
	document.getElementById("meetingDate").value = date;
	dijit.byId("floatingBoxParentContainer").set("href", "meetingWeekView.do?" + dojo.formToQuery("meetingRoomForm"));
}

//====新增問卷鏈結========
function questionaryLink(linkDn) {
	var dn = document.getElementById("questionaryDn").value;
	if (dn.replace(/[\s　]+/g, "") == '') {
		meetingSaveLess(linkDn);
	} else {
		dojo.xhrPost({
			url: "questionaryLink.do",
			content: { dn: dn, linkDn: linkDn },
			load: function(response, ioArgs) {
				document.getElementById("divQuestionaryLinks").innerHTML = response;
				eipDialogClose();
			}
		});
	}
}
//====刪除問卷鏈結========
function questionaryLinkDel(linkDn) {
	var dn = document.getElementById("questionaryDn").value;
	dojo.xhrPost({
		url: "questionaryLinkDel.do",
		content: { dn: dn, linkDn: linkDn },
		load: function(response, ioArgs) {
			document.getElementById("divQuestionaryLinks").innerHTML = response;
			eipDialogClose();
		}
	});
}
function questionaryCopyLink(url, dn, type) {
	var baseUrl = window.location.toString();
	var tempUrl = baseUrl.substring(baseUrl.indexOf(":") + 3);
	if (tempUrl.indexOf("/") == tempUrl.lastIndexOf("/"))
		baseUrl = url;
	else
		baseUrl = url + tempUrl.substring(tempUrl.indexOf("/"), tempUrl.lastIndexOf("/"));

	if (window.clipboardData) {
		window.clipboardData.setData("text", baseUrl + "/questionaryLoginForm.do?questionaryDn=" + dn + "&type=" + type);
	} else if (navigator.userAgent.indexOf("Opera") != -1) {
		window.location = txt;
	} else if (window.netscape) {
		try {
			netscape.security.PrivilegeManager.enablePrivilege("UniversalXPConnect");
		} catch (e) {
			alert(i18nGetMessage("event.view.questionaryClipboardDenied", "很抱歉！複製到剪貼簿被瀏覽器拒絕。請直接複製以下連結：\n") + baseUrl + "/questionaryLoginForm.do?questionaryDn=" + dn + "&type=" + type);
		}
		var clip = Components.classes['@mozilla.org/widget/clipboard;1'].createInstance(Components.interfaces.nsIClipboard);
		if (!clip)
			return;
		var trans = Components.classes['@mozilla.org/widget/transferable;1'].createInstance(Components.interfaces.nsITransferable);
		if (!trans)
			return;
		trans.addDataFlavor('text/unicode');
		var str = new Object();
		var len = new Object();
		var str = Components.classes["@mozilla.org/supports-string;1"].createInstance(Components.interfaces.nsISupportsString);
		var copytext = txt;
		str.data = copytext;
		trans.setTransferData("text/unicode", str, copytext.length * 2);
		var clipid = Components.interfaces.nsIClipboard;
		if (!clip)
			return false;
		clip.setData(trans, null, clipid.kGlobalClipboard);
	} else {
		if(location.href.indexOf('cloudPortal.do')!==-1){
			const tempInput = document.createElement('textarea')
		    tempInput.value =  baseUrl + "/questionaryLoginForm.do?questionaryDn=" + dn + "&type=" + type +"&new=new"
		    document.body.appendChild(tempInput)
		
		    // 選中文本並複製
		    tempInput.select()
		    document.execCommand('copy')
		
		    // 移除臨時文本區
		    document.body.removeChild(tempInput)
		    notyf.open({
				type: 'info',
				message: i18nGetMessage("event.view.questionaryCopyLinkSuccess", "連結複製成功")
			})
		    return
		}else{
			var myDialog = new dijit.Dialog({
				title: i18nGetMessage("event.view.questionaryCopyLinkTitle", "請直接複製以下連結"),
				content: "<input type='text' value='" + baseUrl + "/questionaryLoginForm.do?questionaryDn=" + dn + "&type=" + type + "' style='width:480px' readonly>",
				style: "width: 500px"
			});
			myDialog.show();
			return false;
		}
	}
	alert(i18nGetMessage("event.view.questionaryCopyCompleted", "複製完成！"));
	return false;
}
//====答題驗證問卷 重考========
function questionaryRetest(userId, dn) {
	if (confirm(i18nGetMessage("event.view.questionaryRetestConfirm", "確定要重考?"))) {
		dojo.xhrPost({
			url: "questionaryRetestChk.do",
			content: { userId: userId, questionaryDn: dn },
			load: function(response, ioArgs) {
				if (response == 'true') {
					dojo.xhrPost({
						url: "questionaryResultDel.do",
						content: { userId: userId, random: 0, questionaryDn: dn },
						load: function(response, ioArgs) {
							closeWindow(1);
						}
					});
				} else {
					alert(i18nGetMessage("event.view.questionaryRetestLimitExceeded", "已超出重考次數限制"));
				}
			}
		});
	}
}
function questionBankInit() {
	dojoAjaxHref("questionBankInit.do");
}
function questionBankList(type) {
	dijit.byId("divQuestionList").set("href", "questionBankList.do?type=" + type + "&page=1");
}
function questionBankShow(type) {
	nbgDialogPopup("questionBankList.do?type=" + type + "&page=1", "題庫選題");
}
function questionBankPage(page) {
	var type = document.getElementById("questionType").value;
	nbgDialogPopup("questionBankList.do?type=" + type + "&page=" + page, "題庫選題");
}
function questionBankSync(id) {
	if (document.getElementById("questionBank" + id).checked) {
		var sTemp = "<input type='hidden' id='questionCheck" + id + "' name='questionCheck' value='" + id + "'>";
		document.getElementById("divQuestionSelect").innerHTML += sTemp;
	} else {
		var domParent = document.getElementById("divQuestionSelect");
		var domChild = document.getElementById("questionCheck" + id);
		domParent.removeChild(domChild);
	}
}
function questionBankPour() {
	var insertCount = document.getElementById("insertCount") == null ? "" : document.getElementById("insertCount").value;
	
	dojo.xhrPost({
		url: "questionBankPour.do",
		form: "questionaryEditForm",
		content: { "insertCount": insertCount },
		load: function(response, ioArgs) {
			nbgDialogClose();
			document.getElementById("divQuestionSelect").innerHTML = "";
			dijit.byId("divQuestionDisplay").refresh();
		}
	});
}
function questionBankEdit(id) {
	nbgDialogPopup("questionBankEdit.do?id=" + id, "編輯題目");
}
function questionBankSave() {
	dojo.xhrPost({
		url: "questionBankSave.do",
		form: "questionBankForm",
		load: function(response, ioArgs) {
			nbgDialogClose();
		}
	});
}
function questionBankImportForm(quota) {
	var dn = document.getElementById("questionaryDn").value;
	var shtml = "<p><a href='questionBankExport.do' target='_blank'>====&gt;&nbsp;格式範例文件下載&nbsp;&lt;====</a></p>";
	eipDialogPopup("fileUploadForm.do?uploadQuota=" + quota + "&otherParam=" + encodeURIComponent(dn) + "&shtml=" + encodeURIComponent(shtml) + "&jscript=questionBankImport('" + quota + "')", "匯入題目");
}
function questionBankImport(quota) {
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
				url: "questionBankImport.do?uploadQuota=" + quota + "&param=" + encodeURIComponent(dn),
				handleAs: "html", //response type from the server
				handle: function(response, ioArgs) {
					questionBankShow(1);
				}
			});
		} else {
			alert("上傳檔案格式不符！\n請重新確認....");
		}
	}
}
function questionLinkEdit(dn) {
	nbgDialogPopup("questionLinkEdit.do?dn=" + encodeURIComponent(dn), "編輯跳題");
}
function questionLinkSave() {
	dojo.xhrPost({
		url: "questionLinkSave.do",
		form: "questionLinkForm",
		load: function(response, ioArgs) {
			nbgDialogClose();
		}
	});
}
function questionJump(ou, dns) {
	var relations = document.getElementsByName("relationDn_" + ou)
	for (var i = 0; i < relations.length; i++) {
		var key = relations[i].value.substring(relations[i].value.indexOf("=") + 1, relations[i].value.indexOf(","));
		if (dns == relations[i].value || dns.indexOf(relations[i].value) > -1) {
			if (document.getElementById("divEnabled_" + key)) {
				document.getElementById("divEnabled_" + key).style.display = "";
			}
			if (document.getElementById("divDisabled_" + key)) {
				document.getElementById("divDisabled_" + key).style.display = "none";
			}
		} else {
			if (document.getElementById("divEnabled_" + key)) {
				document.getElementById("divEnabled_" + key).style.display = "none";
			}
			if (document.getElementById("divDisabled_" + key)) {
				document.getElementById("divDisabled_" + key).style.display = "";
			}
		}
	}
}
function questionGroupEdit(dn) {
	nbgDialogPopup("questionGroupEdit.do?dn=" + encodeURIComponent(dn), "編輯題組");
}
function questionGroupSave(dn) {
	var extra = document.getElementById("questionGroupExtra").value;
	var parentDn = document.getElementById("questionaryDn") ? document.getElementById("questionaryDn").value : document.getElementById("activityDn").value
	dojo.xhrPost({
		url: "questionGroupSave.do",
		content: { dn: dn, extra: extra, parentDn: parentDn },
		load: function(response, ioArgs) {
			nbgDialogClose();
			if (dijit.byId("divQuestionDisplay"))
				dijit.byId("divQuestionDisplay").refresh();
			if (dijit.byId("divRequestDisplay"))
				dijit.byId("divRequestDisplay").refresh();
		}
	});
}
function questionGroupDel(dn) {
	if (confirm("確定要刪除？")) {
		dojo.xhrPost({
			url: "questionGroupDel.do",
			content: { dn: dn },
			load: function(response, ioArgs) {
				if (dijit.byId("divQuestionDisplay"))
					dijit.byId("divQuestionDisplay").refresh();
				if (dijit.byId("divRequestDisplay"))
					dijit.byId("divRequestDisplay").refresh();
			}
		});
	}
}
function questionJoinGroupPop(dn) {
	document.getElementById("groupQuestionDn").value = dn;
	dijit.byId('dialogQuestionGroup').titleNode.innerHTML = "請選擇欲加入的題組";
	dijit.byId('dialogQuestionGroup').show();
}
function questionJoinGroup(questionDn, groupDn, join) {
	dojo.xhrPost({
		url: "questionJoinGroup.do",
		content: { questionDn: questionDn, groupDn: groupDn, join: join },
		load: function(response, ioArgs) {
			dijit.byId('dialogQuestionGroup').hide();
			if (dijit.byId("divQuestionDisplay"))
				dijit.byId("divQuestionDisplay").refresh();
			if (dijit.byId("divRequestDisplay"))
				dijit.byId("divRequestDisplay").refresh();
		}
	});
}
function questionaryTarget(dn, title) {
	nbgDialogPopup("questionaryTarget.do?dn=" + encodeURIComponent(dn), title);
}
function questionaryMasterEdit(dn, title) {
	nbgDialogPopup("questionaryMasterEdit.do?dn=" + encodeURIComponent(dn), title);
}
function questionaryMasterSave() {
	var theDns = orgtreeChkAll3();	//====程式位於box_oregtree.js=======
	if (theDns) {
		dojo.xhrPost({
			url: "questionaryMasterSave.do",
			content: { masterDn: theDns, questionaryDn: document.getElementById("questionaryDn").value },
			handleAs: "json",
			load: function(response, ioArgs) {
				if (response.returnMsg != null && response.returnMsg != "") {
					alert(response.returnMsg);
				}
				if (response.success) {
					eipDialogClose();
					if (dijit.byId("divMasterDisplay")) {
						dijit.byId("divMasterDisplay").refresh();
					} else {
						if (dijit.byId("nbgDialog").open)
							dijit.byId("nbgDialog").refresh();
					}
				}
			}
		});
	}
}
//=====刪除發佈對象==========
function questionaryMasterDrop(masterDn) {
	dojo.xhrPost({
		url: "questionaryMasterDrop.do",
		content: { masterDn: masterDn, questionaryDn: document.getElementById("questionaryDn").value },
		handleAs: "json",
		load: function(response, ioArgs) {
			if (response.returnMsg != null && response.returnMsg != "") {
				alert(response.returnMsg);
			}
			if (response.success) {
				eipDialogClose();
				if (dijit.byId("divMasterDisplay")) {
					dijit.byId("divMasterDisplay").refresh();
				} else {
					if (dijit.byId("nbgDialog").open)
						dijit.byId("nbgDialog").refresh();
				}
			}
		}
	});
}
function questionarySearchForm(dn) {
	eipDialogPopup("questionarySearchForm.do" + (dn == "" ? "" : "?dn=" + encodeURIComponent(dn)), i18nGetMessage("event.view.questionarySearch", "搜尋"));
}
function questionarySearch() {
	if (document.getElementById("searchRange")) {
		dojoAjaxHref("questionaryList.do?" + dojo.formToQuery("questionarySearchForm"), "divQuestionaryContent");
	} else {
		dojoAjaxHref("questionaryResult.do?" + dojo.formToQuery("questionarySearchForm"), "divQuestionaryContent");
	}
	eipDialogClose();
}
//====顯示上傳介面===========
function questionaryUploadForm(quota) {
	var dn = document.getElementById("questionaryDn").value;
	eipDialogPopup("fileUploadForm.do?uploadQuota=" + quota + "&otherParam=" + encodeURIComponent(dn) + "&jscript=eipFileUpload('questionaryUpload','" + quota + "')", "上傳檔案附件");
}
function questionaryFilesDownload(dn, uid, key) {
	if (confirm("系統將以壓縮檔方式，下載所有檔案，若檔案較多需要花費較長時間，敬請耐心等候！")) {
		window.open("questionaryFilesDownload.do?dn=" + encodeURIComponent(dn) + "&uid=" + uid + "&key=" + key);
	}
}
// === 範本 function start ===
// === 設定公開或私人問卷 ===
function questionTemplateUpdate(ques_dn, isPublicType) {
	dojo.xhrPost({
		url: "questionTemplateUpdate.do",
		handleAs: "json",
		content: {
			"questionaryDn": ques_dn,
			"isPublicType": isPublicType,
		},
		load: function(response, ioArgs) {
			alert(response.message);
		}
	});
}
function isTemplate() {
	var q = confirm(i18nGetMessage("event.view.questionaryUseTemplateConfirm", "是否引用範本問卷?"));
	if (q == true) {
		questionTemplateList(1);
	} else {
		questionaryAddForm();
	}
}
// === 選擇範本後，跳到編輯頁 ===
function templateShow() {
	var type = document.getElementById("questionaryType").value;
	var questionaryDn = "";
	var radios = document.getElementsByName("templateDn");
	for (var i = 0; i < radios.length; i++) {
		if (radios[i].checked) {
			questionaryDn = radios[i].value;
			break;
		}
	}
	if (questionaryDn == "") {
		alert("請選擇範本");
	} else {
		dojo.xhrPost({
			url: "questionTemplateUpdate.do",
			handleAs: "json",
			content: {
				"questionaryDn": questionaryDn,
				"isPublicType": '3',
			},
			load: function(response, ioArgs) {
				dojoAjaxHref("questionaryEdit.do?questionaryDn=" + response.dn + "&type=" + type, "divQuestionaryContent");
				nbgDialogClose();
			}
		});
	}

}
// === 刪除範本 ===
function templateDel(questionaryDn) {
	var q = confirm("確定要刪除範本?");
	if (q) {
		dojo.xhrPost({
			url: "questionTemplateDel.do",
			//			handleAs: "json",
			content: {
				"questionaryDn": questionaryDn,
			},
			load: function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				questionTemplateList(1);
			}
		});
	}
}
// === 範本頁 Start ===
function questionTemplateList(type) {
	nbgDialogPopup("questionTemplateList.do?type=" + type + "&page=1", i18nGetMessage("event.view.questionaryTemplateLibrary", "範本庫"));
}
function questionaryTemplateListForm(ques_dn, type) {
	eipDialogPopup("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type, "內容檢視")
}
// === 範本頁 End ===
// === 選擇帶入同仁 Start ===
function addPeopleOption() {
	var theDns = orgtreeChkAll3();
	$('input[name=orgChk]').each(function(idx, e) {
		if (e.checked) {
			if (e.className !== 'isGroup') {
				document.getElementById("optionValue").value = e.title;
				document.getElementById("optionValue").value.replace(/,/g, "，");
				questionaryFieldSettingOption();
			}
		}
	});
	document.getElementById("optionValue").value = "";
	eipDialogClose();
}
// === 選擇帶入同仁 End ===
// === 種類8 標準版 檔案上傳 Start ===
function questionaryFileSelected(quota, sort) {
	var files = document.getElementById("filename" + sort).files;
	var totalSize = 0;
	for (var i = 0; i < files.length; i++) {
		if (files[i]) {
			totalSize += files[i].size;
		}
	}
	if (totalSize > quota * 1048576) {
		alert("<b style='color:red'>目前選擇的檔案大小已超過上傳限制</b>");
	}
}
function questionaryFileUpload(sort, quota) {
	var files = document.getElementById("filename" + sort).files;
	var fileDeny = "";
	for (var i = 0; i < files.length; i++) {
		fileDeny = eipFileUploadFilter(files[i].name);
		if (fileDeny != "") { //類型不合規定
			break;
		}
	}
	if (fileDeny != "") {
		// 檔名不合規定
		alert(fileDeny);
	} else if (files.length == 0) {
		alert("請選擇檔案上傳。");
	} else {
		var dn = document.getElementById("questionaryDn").value;
		var fd = new FormData();
		for (var i = 0; i < files.length; i++) {
			fd.append("filename", files[i]);
		}
		var xhr = new XMLHttpRequest();
		xhr.upload.addEventListener("progress", questionaryUploadProgress, false);
		xhr.addEventListener("load", questionaryUploadComplete);
		xhr.addEventListener("error", uploadFailed);
		xhr.addEventListener("abort", uploadCanceled);
		xhr.open("POST", "questionaryFileUpload.do?uploadQuota=" + quota + "&param=" + encodeURIComponent(dn) + "&sort=" + sort);
		xhr.send(fd);
	}
}
function questionaryUploadProgress(evt) {
	if (evt.lengthComputable) {
		var percentComplete = Math.round(evt.loaded * 100 / evt.total);
	} else {

	}
}
function questionaryUploadComplete(evt) { /*當伺服器回應後，這個事件就會被觸發 */
	eval(evt.target.responseText.replace(/<script.*?>|<\/script>/ig, ""));
}
function questionaryFileUpload2(sort, quota, isNotSaveDB) {
	var files = document.getElementById("filename" + sort).files;
	var fileDeny = "";
	for (var i = 0; i < files.length; i++) {
		fileDeny = eipFileUploadFilter(files[i].name);
		if (fileDeny != "") { //類型不合規定
			break;
		}
	}
	if (fileDeny != "") {
		// 檔名不合規定
		alert(fileDeny);
	} else if (files.length == 0) {
		alert("請選擇檔案上傳。");
	} else {
		var dn = document.getElementById("questionaryDn").value;
		var fd = new FormData();
		for (var i = 0; i < files.length; i++) {
			fd.append("filename", files[i]);
		}
		var xhr = new XMLHttpRequest();
		xhr.upload.addEventListener("progress", questionaryUploadProgress, false);
		xhr.addEventListener("load", questionaryUploadComplete);
		xhr.addEventListener("error", uploadFailed);
		xhr.addEventListener("abort", uploadCanceled);
		xhr.open("POST", "questionaryFileUpload.do?uploadQuota=" + quota + "&param=" + encodeURIComponent(dn) + "&sort=" + sort + "&isNotSaveDB=" + isNotSaveDB);
		xhr.send(fd);
	}
}

// 不刪除DB資料
function questionaryEipImagesDelete2(realName, fileName, filePath, divId, sort) {
	var fileImages = document.getElementsByName("fileImages" + sort);
	var realImages = document.getElementsByName("realImages" + sort);
	var theDelImages = document.getElementById("delImages");
	var htmlTemp = "";
	if (divId == "divIconFile") {
		var iconImages = document.getElementsByName("iconImages");
		var iconRealImages = document.getElementsByName("iconRealImages");
		for (var i = 0; i < iconImages.length; i++) {
			if (realName != iconRealImages[i].value) {
				htmlTemp += "<div style=\"width:100%;text-align:left;float:left;\"><a href=\"javascript:eipFileDownload('" + iconRealImages[i].value.escape() + "','" + iconImages[i].value.escape() + "','" + filePath + "')\">" + iconImages[i].value.escape() + "</a> ";
				htmlTemp += "<a href=\"javascript:questionaryEipImagesDelete2('" + iconRealImages[i].value.escape() + "','" + iconImages[i].value.escape() + "','" + filePath + "','" + divId + "')\" class=\"eipDropIcon eipIcon\" style=\"float:right;\" title=\"刪除「" + iconImages[i].value.escape() + "」\"></a>";
				htmlTemp += "<img src='fileView.do?realName=" + iconRealImages[i].value.escape() + "&filePath=" + filePath + "' width='100'>";
				htmlTemp += "<input type='hidden' name='iconImages' value='" + iconImages[i].value.escape() + "'>";
				htmlTemp += "<input type='hidden' name='iconRealImages' value='" + iconRealImages[i].value.escape() + "'></div>";
			} else {
				if (theDelImages)
					theDelImages.value += realName + ",";
			}
		}
	} else {
		for (var i = 0; i < fileImages.length; i++) {
			if (realName != realImages[i].value) {
				htmlTemp += "<div style=\"width:100%;text-align:left;float:left;\"><a href=\"javascript:eipFileDownload('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "')\">" + fileImages[i].value + "</a> ";
				if (document.getElementById(realImages[i].value) && document.getElementById(realImages[i].value).value == 1) {
					// 預覽圖片
					htmlTemp += "<input type='hidden' id='" + realImages[i].value + "' value='1' >";
					htmlTemp += "<img src='fileView.do?realName=" + realImages[i].value + "&filePath=" + filePath + "' width='100px' height='50px' alt='' >";
				}
				htmlTemp += "<a href=\"javascript:questionaryEipImagesDelete2('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "','" + divId + "','" + sort + "')\" class=\"eipDropIcon eipIcon\" style=\"float:right;\" title=\"刪除「" + fileImages[i].value + "」\"></a>";
				htmlTemp += "<input type='hidden' name='fileImages" + sort + "' value='" + fileImages[i].value + "'>";
				htmlTemp += "<input type='hidden' name='realImages" + sort + "' value='" + realImages[i].value + "'></div>";
			} else {
				if (theDelImages)
					theDelImages.value += realName + ",";
			}
		}
	}
	document.getElementById(divId).innerHTML = htmlTemp;
	if (divId == 'divMeetingFiles') {
		meetingProcessSave();
	}
}
// === 種類8 標準版 檔案上傳 End ===
function questionaryCorrectScore(userId, random) {
	if (!random || random == "" || random == undefined) {
		random = 0;
	}
	var dn = document.getElementById("questionaryDn").value;
	var type = document.getElementById("questionaryType").value;
	var positionX = (document.body.offsetWidth - 680) / 2;
	popupForm("questionaryCorrectScore.do?questionaryDn=" + encodeURIComponent(dn) + "&userId=" + userId + "&type=" + type + "&random=" + random, "手動批改分數", 680, positionX, 50, 1);
}
// 測驗問卷:手動修改分數
function questionaryScoreUpdate() {
	var newScore = document.getElementsByName("newScore");
	var dn = document.getElementById("questionaryDn").value;
	var userId = document.getElementById("userId").value;
	var scores = "";
	var pass = true;
	for (var i = 1; i < newScore.length + 1; i++) {
		var chkScore = "";
		if (i < 10) {
			chkScore = document.getElementById("newScore0" + i).value;
		} else {
			chkScore = document.getElementById("newScore" + i).value;
		}
		if (chkScore.length < 1) {
			pass = false;
			alert("有分數尚未輸入");
			break;
		}
		scores += chkScore + ",";
	}
	if (pass) {
		dojo.xhrPost({
			url: "questionaryScoreUpdate.do",
			handleAs: "json",
			content: {
				"questionaryDn": dn,
				"userId": userId,
				"scores": scores
			},
			load: function(response, ioArgs) {
				if (response.success) {
					alert("批改成功!");
					closeWindow(1);
					questionaryResult(dn);
				} else {
					alert("送出失敗，請聯絡管理員!");
				}
			}
		});
	}
}

// 連結QrCode
function questionaryLinkQrcode(url, type, dn, qType) {
	//    url = btoa(unescape(encodeURIComponent(url)));
	if (type == 1) {
		var baseUrl = window.location.toString();
		var tempUrl = baseUrl.substring(baseUrl.indexOf(":") + 3);
		if (tempUrl.indexOf("/") == tempUrl.lastIndexOf("/")) {
			baseUrl = url;
		} else {
			baseUrl = url + tempUrl.substring(tempUrl.indexOf("/"), tempUrl.lastIndexOf("/"));
		}
		url = baseUrl + "/questionaryLoginForm.do?questionaryDn=" + dn + "&type=" + qType;
	}

	eipDialogPopup("questionaryLinkQrcode.do?url=" + url, "連結QrCode")
}

// 問卷選項:單選、複選拖曳
function optionDivMove() {
	// 若要拖曳再複寫這個function在eip2.js，目前可拖曳:高餐旅nkhc
}
