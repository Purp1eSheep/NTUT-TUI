
// 即時QA

function instantTrainingQaSubjectList(tcbId) {
	
	eipDialogPopup("instantTrainingQaSubjectList.do?itemNo="+tcbId  , "即時問答");
	/*
	 換頁
	  dojoAjaxHref("instantTrainingQaSubjectList.do?itemNo="+tcbId  , "divTrainingInitBottom");
	  彈出來
	  nbgDialogPopup、eipDialogPopup
	 */
}

function instantQaSubjectForm(subjectId,tcbId,tcbName,subjectName) {
	var param = "tcbId="+tcbId+"&tcbName="+tcbName+"&subjectId="+subjectId+"&subjectName="+subjectName;
	if(subjectId == null || subjectId == ''){
		nbgDialogPopup("instantQaSubjectForm.do?"+ param , "新增問答主題");
  	}else{
  		nbgDialogPopup("instantQaSubjectForm.do?"+ param , "修改問答主題名稱");
  	}
}

/*
 function lesson4DbForm(playerId){
	eipDialogPopup("lesson4DbForm.do?playerId="+playerId, "球員資料編輯");
}
 */


function instantQaCheck(tcbId){
  	var theForm = document.getElementById("instantQaSubjectForm");
  	if(theForm.subjectName.value == ""){
  		alert("請輸入「即時問答主題」。");
  		theForm.playerNo.focus();
  	}else{
  		dojo.xhrPost({
			url : "instantQaSubjectSave.do",
			form : theForm,
			content : {
				tcbId : tcbId
			},
			load : function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				instantTrainingQaSubjectList(tcbId);
			}
		});
  	}
}

function instantQaSubjectDel(subjectId,tcbId) {
	if (confirm("確定刪除此問答主題？")) {
		dojo.xhrPost({
			url : "instantQaSubjectDel.do",
			content : {
				subjectId : subjectId
			},
			load : function(response, ioArgs) {
				alert(response);
				instantTrainingQaSubjectList(tcbId);
			}
		});
	}
}
function instantQaSubjectMain(subjectId,tcbId) {
	var url = location.protocol + "//" + location.host;
	var param = "subjectId=" + subjectId+"&tcbId=" + tcbId+"&url="+url ;
	nbgDialogPopup("instantQaSubjectMain.do?" + param, "課中作業>即時問答QRCode");
}

function instantQaSubjectStatus(subjectId,status,tcbId) {
	if (confirm("確定變更狀態？")) {
		dojo.xhrPost({
			url : "instantQaSubjectStatus.do",
			content : {
				subjectId : subjectId,
				status : status
			},
			load : function(response, ioArgs) {
				alert(response);
				instantTrainingQaSubjectList(tcbId);
			}
		});
	}
}

function instantQaMemList(tcbId) {
	
	nbgDialogPopup("instantQaMemList.do?itemNo="+tcbId  , "即時問答");
	/*
	 換頁
	  dojoAjaxHref("instantTrainingQaSubjectList.do?itemNo="+tcbId  , "divTrainingInitBottom");
	  彈出來
	  nbgDialogPopup、eipDialogPopup
	 */
}

function instantQaSubQuestion(subjectId,tcbId,tcbName,subjectName,type) {
	var param = "tcbId="+tcbId+"&tcbName="+tcbName+"&subjectId="+subjectId+"&subjectName="+subjectName+"&type="+type;
	nbgDialogPopup("instantQaSubQuestion.do?"+ param , "問答主題："+subjectName);
}

function instantQaSubQuestionForm(QaId,qcontent,tcbId,tcbName,subjectId,subjectName,type) {
	var param = "tcbId="+tcbId+"&tcbName="+tcbName+"&subjectId="+subjectId+"&subjectName="+subjectName+"&QaId="+QaId+"&qcontent="+qcontent+"&type="+type;
	
	if(QaId == null || QaId == ''){
		nbgDialogPopup("instantQaSubQuestionForm.do?"+ param , "新增問答 (問答主題："+subjectName+")");
  	}else{
  		nbgDialogPopup("instantQaSubQuestionForm.do?"+ param , "編輯問答 (問答主題："+subjectName+")");
  	}
}

function instantQaSubQuestionSave(QaId,tcbId,tcbName,subjectId,subjectName,type){
  	var theForm = document.getElementById("instantQaSubQuestionForm");
  	dojo.xhrPost({
		url : "instantQaSubQuestionSave.do",
		form : theForm,
		content : {
			QaId :QaId,
			tcbId : tcbId,
			tcbName : tcbName,
			subjectId : subjectId,
			subjectName : subjectName
		},
		load : function(response, ioArgs) {
			alert(response);
			nbgDialogClose();
			instantQaSubQuestion(subjectId,tcbId,tcbName,subjectName,type);
		}
	});
}

function instantQaAnswerForm(AnsId,QaId,qcontent,content,tcbId,tcbName,subjectId,subjectName,type) {
	var param = "tcbId="+tcbId+"&tcbName="+tcbName+"&subjectId="+subjectId+"&subjectName="+subjectName+"&QaId="+QaId+"&qcontent="+qcontent+"&type="+type+"&content="+content+"&AnsId="+AnsId;
	
	nbgDialogPopup("instantQaAnswerForm.do?"+ param , "編輯回覆");
  	
}

function instantQaAnswerSave(AnsId,QaId,tcbId,tcbName,subjectId,subjectName,type){
  	var theForm = document.getElementById("instantQaAnswerForm");
  	dojo.xhrPost({
		url : "instantQaAnswerSave.do",
		form : theForm,
		content : {
			AnsId :AnsId,
			QaId :QaId,
			tcbId : tcbId,
			tcbName : tcbName,
			subjectId : subjectId,
			subjectName : subjectName
		},
		load : function(response, ioArgs) {
			alert(response);
			nbgDialogClose();
			instantQaSubQuestion(subjectId,tcbId,tcbName,subjectName,type);
		}
	});
}

//即時QA
function instantQaInit(qToken){
	dojoAjaxHref("instantQaOutsideIndex.do?qToken=" + qToken);
}
function instantQaIndex(qToken, invitationCode){
	dojoAjaxHref("instantQaOutsideQuestionList.do?qToken=" + qToken + "&invitationCode=" + invitationCode, "divInstantQaOutsideContent", true);
}
function instantQaOutsideQuestionList(){
	dojoAjaxHref("instantQaOutsideQuestionList.do", "divInstantQaOutsideContent", true);
}
function instantQaOutsideForm(){
	history.pushState(null, null, "");
	dojoAjaxHref("instantQaOutsideForm.do", "divInstantQaOutsideContent", true);
}
function instantQaOutsideFormView(id){
	history.pushState(null, null, "");
	dojoAjaxHref("instantQaOutsideFormView.do?id=" + id, "divInstantQaOutsideContent", true);
}
// 查看成員
function instantQaOutsideMemberList(){
	history.pushState(null, null, "");
	dojoAjaxHref("instantQaOutsideMemberList.do", "divInstantQaOutsideContent");
}
//外部登入驗證
function instantQaOutsideLoginVerification(){
	var theForm = document.getElementById("loginForm");
	dojo.xhrPost({
		url : "instantQaOutsideLoginVerification.do",
		form : theForm,
		content : {
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.success){
				instantQaOutsideQuestionList();
			}else{
				alert(response.message);	
			}
		}
	});
}
//內部驗證
function instantQaLoginVerification(qToken){
	dojo.xhrPost({
		url : "instantQaLoginVerification.do",
		content : {
			qToken : qToken
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.success){
				// 不另開新頁
//				nbgDialogClose();
//				eipDialogClose();
//				instantQaInit(qToken);
				// 另開新頁
				var url = location.protocol + "//" + location.host + "/instantQaOutsideIndex.do";
				window.open(url);
			}else{
				alert(response.returnMsg);	
			}
		}
	});
}

//新增問題
function instantQaOutsideQuestionUpdate(){
	var theForm = document.getElementById("contentForm");
	dojo.xhrPost({
		url : "instantQaOutsideQuestionUpdate.do",
		form : theForm,
		content : {
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.success){
				instantQaOutsideQuestionList();
			}else{
				alert(response.message);	
			}
		}
	});
}
// 新增回答
function instantQaOutsideAnswersUpdate(){
	var theForm = document.getElementById("replyForm");
	dojo.xhrPost({
		url : "instantQaOutsideAnswersUpdate.do",
		form : theForm,
		content : {
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.success){
				instantQaOutsideFormView(response.questionId);
			}else{
				alert(response.message);	
			}
		}
	});
}
// 開始/暫停 提問
function instantQaOutsideStatusUpdate(){
	dojo.xhrPost({
		url : "instantQaOutsideStatusUpdate.do",
		handleAs : "json",
		load : function(response, ioArgs) {
			alert(response.message);
			document.getElementById("startStop").innerHTML = response.btnMsg;
			location.reload();
		}
	});
}
// 登出
function instantQaOutsideSignOut(){
	dojo.xhrPost({
		url : "instantQaOutsideSignOut.do",
		load : function(response, ioArgs) {
			location.reload();
		}
	});
}
// 刪除問題
function instantQaOutsideQuestionDel( id ) {
	if(confirm("確定要刪除此問題?")){
		dojo.xhrPost({
			url : "instantQaOutsideQuestionDel.do",
			content : {
				id : id
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				if (response.success) {
					location.reload();
				} else {
					alert("刪除失敗");
				}
			}
		});
	}
}
// 刪除回答
function instantQaOutsideAnswerDel(id) {
	if(confirm("確定要刪除此回答?")){
		dojo.xhrPost({
			url : "instantQaOutsideAnswerDel.do",
			content : {
				id : id
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				if (response.success) {
					instantQaOutsideFormView(response.questionId);
				} else {
					alert("刪除失敗");
				}
			}
		});
	}
}
//匯出即時問答預覽
function instantTrainingQaView(tcbId){
	var winQaListPrint = window.open("instantTrainingQaView.do?tcbId=" + tcbId, "winStationeryPrint", "left=50,top=50,scrollbars=yes,resizable=yes,width=1350,height=800");
	winQaListPrint.focus();
}
//匯出即時問答
function instantTrainingQaExport(tcbId){
	window.open("instantTrainingQaExport.do?tcbId=" + tcbId);
}
// 上傳
function instantQaFileUpload(){
	eipDialogPopup("fileUploadForm.do?uploadQuota=" + 50 + "&jscript=eipFileUpload('instantQaUpload','50')", "上傳附件");
}
// 檔案刪除
function eipImagesDeleteInstantQa(realName, fileName, filePath, divId, sort) {
	var pass = true;
	if(!sort)
		sort = "";
	if (divId == 'divQuestionaryFiles') {
		if (confirm("確定要將檔案刪除？")) {
			dojo.xhrPost({
				url : "questionaryFileDel.do",
				content : {
					dn : document.getElementById("questionaryDn").value,
					filename : fileName,
					realname : realName
				},
				load : function(response, ioArgs) {

				}
			});
		}else{
			pass = false;
		}
	}else if (divId.indexOf("divAttachment") != -1  && document.getElementById("questionaryDn") != null) {
		if (confirm("確定要將檔案刪除？")) {
			dojo.xhrPost({
				url : "questionaryFileDel.do",
				content : {
					dn : document.getElementById("questionaryDn").value,
					userId : document.getElementById("userId").value,
					filename : fileName,
					realname : realName,
					divId : divId
				},
				load : function(response, ioArgs) {

				}
			});
		}else{
			pass = false;
		}
	}
	if(pass){
		var fileImages = document.getElementsByName("fileImages"+sort);
		var realImages = document.getElementsByName("realImages"+sort);
		var theDelImages = document.getElementById("delImages");
		var htmlTemp = "";
		if (divId == "divIconFile") {
			var iconImages = document.getElementsByName("iconImages");
			var iconRealImages = document.getElementsByName("iconRealImages");
			for (var i = 0; i < iconImages.length; i ++) {
				if (realName != iconRealImages[i].value) {
					htmlTemp += "<div><a href=\"javascript:eipFileDownload('" + iconRealImages[i].value.escape() + "','" + iconImages[i].value.escape() + "','" + filePath + "')\">" + iconImages[i].value.escape() + "</a> ";
					htmlTemp += "<a href=\"javascript:eipImagesDelete('" + iconRealImages[i].value.escape() + "','" + iconImages[i].value.escape() + "','" + filePath + "','" + divId + "')\" class=\"eipDropIcon eipIcon\" style=\"float:right;\" title=\"刪除「" + iconImages[i].value.escape() + "」\"></a>";
					htmlTemp += "<img src='fileView.do?realName=" + iconRealImages[i].value.escape() + "&filePath=" + filePath + "' width='100'>";
					htmlTemp += "<input type='hidden' name='iconImages' value='" + iconImages[i].value.escape() + "'>";
					htmlTemp += "<input type='hidden' name='iconRealImages' value='" + iconRealImages[i].value.escape() + "'></div>";
				} else {
					if(theDelImages)
						theDelImages.value += realName + ",";
				}
			}
		} else {
			for (var i = 0; i < fileImages.length; i ++) {
				if (realName != realImages[i].value) {
					htmlTemp += "<div><a href=\"javascript:eipFileDownload('" + realImages[i].value.escape() + "','" + fileImages[i].value.escape() + "','" + filePath + "')\">" + fileImages[i].value.escape() + "</a>";
					htmlTemp += "<button onclick=\"javascript:eipImagesDelete('" + realImages[i].value.escape() + "','" + fileImages[i].value.escape() + "','" + filePath + "','" + divId + "','" + sort + "')\" class=\"\" style=\"\" >刪除</button>";
					htmlTemp += "<input type='hidden' name='fileImages" + sort + "' value='" + fileImages[i].value.escape() + "'>";
					htmlTemp += "<input type='hidden' name='realImages" + sort + "' value='" + realImages[i].value.escape() + "'></div>";
				} else {
					if(theDelImages)
						theDelImages.value += realName + ",";
				}
			}
		}
		document.getElementById(divId).innerHTML = htmlTemp;
		if (divId == 'divMeetingFiles') {
			meetingProcessSave();
		}
	}
}