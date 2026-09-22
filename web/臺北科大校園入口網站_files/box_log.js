//=======計算log============
function logCount(){
	/*
	dojo.xhrPost({ 
		url: "logCount.do",
		load: function(response, ioArgs){
			document.getElementById("divLogCount").innerHTML += response;
		}
	});
	*/
}
//===點選「系統使用log」===
function logMain(){
	destroyDojoObject("logDateStart");
	destroyDojoObject("logDateEnd"); 
	if (document.getElementById("divAccountMgrMain") != undefined) {
		dojoAjaxHref("logMain.do","divAccountMgrMain");
	} else {
		dojoAjaxHref("logMain.do");
	}
}
//===OAuth log 進階搜詢點選「其他」會出現輸入框===
function logSysNameChange() {
	var sysName = document.getElementById("sysName");
	var sysNameOther = document.getElementById("sysNameOther");

	if (!sysName || !sysNameOther) {
		return;
	}

	var isOther = sysName.value === "__OTHER__";

	sysNameOther.classList.toggle("d-none", !isOther);
	sysNameOther.required = isOther;

	if (!isOther) {
		sysNameOther.value = "";
	}
}
//========點選「個人即時通訊log查詢」=============
function logImUserForm(){
	dojoAjaxHref("logImUserForm.do");
}
//========點選「log類型」=============
function logList(pageNo){
	document.getElementById("searchLogBtn").disabled = true;
	document.getElementById("divLogContent").innerHTML = "資料搜尋中，請稍候...";
	var theSearchFieldValue = "";
	var theSearchKeyValue = "";
	if(document.getElementById("logSearchField") != null){
		theSearchFieldValue = document.getElementById("logSearchField").value;
		theSearchKeyValue = document.getElementById("logSearchKey").value;
	}
	var sDate = document.getElementById("logDateStart").value;
	var eDate = document.getElementById("logDateEnd").value;
	var theLogType = document.getElementById("logType");
	var url = "";
	if(theLogType.value == "im")
		url = "logIm.do";
	//else if(theLogType.value == "61")
		//url = "logKokomeList.do";
	else
		url = "logList.do";

	var theSysName = document.getElementById("sysName");
	if(theLogType.value === "500" && theSysName){
		var theSysNameValue = theSysName.value;
		var theSourceIpValue = document.getElementById("sourceIp").value;
		if(theSysNameValue === "__OTHER__"){
			var theSysNameOtherValue = document.getElementById("sysNameOther").value;
			dojo.xhrPost({
				url: url,
				content: {sDate: sDate, eDate: eDate, logType: theLogType.value, pageNo: pageNo, searchField: theSearchFieldValue, searchKey: theSearchKeyValue, sysName: theSysNameValue, sourceIp: theSourceIpValue, sysNameOther: theSysNameOtherValue},
				load: function(response, ioArgs){
					document.getElementById("searchLogBtn").disabled = false;
					document.getElementById("divLogContent").innerHTML = response;
				}
			});
		}else{
			dojo.xhrPost({
				url: url,
				content: {sDate: sDate, eDate: eDate, logType: theLogType.value, pageNo: pageNo, searchField: theSearchFieldValue, searchKey: theSearchKeyValue, sysName: theSysNameValue, sourceIp: theSourceIpValue},
				load: function(response, ioArgs){
					document.getElementById("searchLogBtn").disabled = false;
					document.getElementById("divLogContent").innerHTML = response;
				}
			});
		}
	}else{
		dojo.xhrPost({
			url: url,
			content: {sDate: sDate, eDate: eDate, logType: theLogType.value, pageNo: pageNo, searchField: theSearchFieldValue, searchKey: theSearchKeyValue},
			load: function(response, ioArgs){
				document.getElementById("searchLogBtn").disabled = false;
				document.getElementById("divLogContent").innerHTML = response;
			}
		});
	}

}
//========進階查詢=============
function logSearchForm(){
	var dojoButton = dijit.byId("advanceOptionBtn");
	if (dojoButton) {
		if(document.getElementById("divLogSearch").innerHTML == ""){
			var theLogType = document.getElementById("logType");
			if(theLogType.value == "0"){
				alert("請選擇log類別。");
			}else{
				dojo.xhrPost({ 
					url: "logSearchForm.do",
					content: {logType: theLogType.value},
					load: function(response, ioArgs){
						document.getElementById("divLogSearch").innerHTML = response;
						dijit.byId("advanceOptionBtn").set("label", "取消進階項目");
					}
				});
			}
		}else{
			document.getElementById("divLogSearch").innerHTML = "";
			dijit.byId("advanceOptionBtn").set("label", "進階項目");
		}
	} else {
		if(document.getElementById("divLogSearch").innerHTML == ""){
			var theLogType = document.getElementById("logType");
			if(theLogType.value == "0"){
				alert("請選擇log類別。");
			}else{
				dojo.xhrPost({ 
					url: "logSearchForm.do",
					content: {logType: theLogType.value},
					load: function(response, ioArgs){
						document.getElementById("divLogSearch").innerHTML = response;
					}
				});
			}
		}else{
			document.getElementById("divLogSearch").innerHTML = "";
		}
	}
}
function logTypeSwitch(type){
	var advanceButton = document.getElementById("advanceOptionBtn");
	var searchLogButton = document.getElementById("searchLogBtn");
	var exportLogButton = document.getElementById("exportLogBtn");
	var exportLogButton_ods = document.getElementById("exportLogBtn_ods");
	if(type == "0"){
		document.getElementById("divLogSearch").innerHTML = "";
		var dojoButton = dijit.byId("advanceOptionBtn");
		if (dojoButton) {
			dijit.byId("advanceOptionBtn").set("disabled", true);
			dijit.byId("searchLogBtn").set("disabled", true);
			dijit.byId("exportLogBtn").set("disabled", true);
			if (exportLogButton_ods) {
				dijit.byId("exportLogBtn_ods").set("disabled", true);
			}
		} else {
			advanceButton.disabled = true;
			searchLogButton.disabled = true;
			exportLogButton.disabled = true;
			if (exportLogButton_ods) {
				exportLogButton_ods.disabled = true;
			}
		}
	}else{
		if(document.getElementById("divLogSearch").innerHTML.replace(/[\s　]+/g, "") != ""){
			dojo.xhrPost({ 
				url: "logSearchForm.do",
				content: {logType: type},
				load: function(response, ioArgs){
					document.getElementById("divLogSearch").innerHTML = response;
				}
			});
		}
		var dojoButton = dijit.byId("advanceOptionBtn");
		if (dojoButton) {
			dijit.byId("advanceOptionBtn").set("disabled", false);
			dijit.byId("searchLogBtn").set("disabled", false);
			dijit.byId("exportLogBtn").set("disabled", false);
			if (exportLogButton_ods) {
				dijit.byId("exportLogBtn_ods").set("disabled", false);
			}
		} else {
			advanceButton.disabled = false;
			searchLogButton.disabled = false;
			exportLogButton.disabled = false;
			if (exportLogButton_ods) {
				exportLogButton_ods.disabled = false;
			}
		}
	}
}
//========開始查詢=============
function logSearch(){
	var theSearchKey = document.getElementById("logSearchKey");
	var theLogType = document.getElementById("logType");
	var sysName = document.getElementById("sysName");
	var sysNameOther = document.getElementById("sysNameOther");

	var isOther = theLogType.value === "500"
		&& sysName
		&& sysName.value === "__OTHER__";

	if (isOther && sysNameOther.value.trim() === "") {
		alert("請輸入其他系統名稱");
		sysNameOther.focus();
		return;
	}

	// 選擇「其他」且已填入系統名稱時，可直接查詢。
	if (theSearchKey.value === "" && !isOther) {
		alert("請輸入關鍵字");
		return;
	}

	logList(1);
}
//========開始查詢for即時訊息=============
function logSearchIm(){
	var theFrom = document.getElementById("keyFrom");
	var theTo = document.getElementById("keyTo");
	if(theFrom.value == "" && theTo.value == ""){
		alert("請輸入「發言者」或「接收者」的關鍵字。");
	}else{
		var theSearchKey = document.getElementById("logSearchKey");
		if(theFrom.value == "")
			theSearchKey.value = "[]";
		else
			theSearchKey.value = theFrom.value;
		theSearchKey.value += ";"
		if(theTo.value == "")
			theSearchKey.value += "[]";
		else
			theSearchKey.value += theTo.value;
		logList(1);
	}
}
//========開始查詢for個人即時訊息=============
function logImUser(pageNo){
	dojo.xhrPost({ 
		url: "logImUser.do",
		content: {pageNo: pageNo, logKey: document.getElementById("logKey").value},
		load: function(response, ioArgs){
			document.getElementById("divLogContent").innerHTML = response;
		}
	});
}
//========取消進階查詢=============
function logSearchClose(){
	document.getElementById("divLogSearch").innerHTML = "";
}
//========點選「匯出log」=============
function logFile(format=''){
	var theLogType = escape(document.getElementById("logType").value);
	if(theLogType == "0"){
		alert("請選擇log類別。");
	}else{
		var sDate = document.getElementById("logDateStart").value;
		var eDate = document.getElementById("logDateEnd").value;
		// 處理日期格式
		// 檢查是否為 yyyy-MM-dd 格式，如果是則轉換為 yyyyMMdd 格式
		if(sDate && sDate.length === 10) {
			sDate = sDate.replace(/-/g, "");
		}
		if(eDate && eDate.length === 10) {
			eDate = eDate.replace(/-/g, "");
		}
		if(isNaN(sDate) || isNaN(eDate) || sDate.length != 8 || eDate.length != 8){
			alert("日期格式錯誤");
		}else{
			var theSearchFieldValue = "";
			var theSearchKeyValue = "";
			if(document.getElementById("logSearchField") != null){
				theSearchFieldValue = escape(document.getElementById("logSearchField").value);
				theSearchKeyValue = escape(document.getElementById("logSearchKey").value);
			}
			if(theLogType != "60")
				location.href = "logFile.do?sDate="+sDate+"&eDate="+eDate+"&logType="+theLogType+"&searchField="+theSearchFieldValue+"&searchKey="+theSearchKeyValue + "&format=" + format;
			else
				location.href = "logImFile.do?logType="+theLogType+"&searchField="+theSearchFieldValue+"&searchKey="+theSearchKeyValue;
		}
	}
}
function logSearchFieldChange(){
	var theLogType = document.getElementById("logType").value;
	var theLogField = document.getElementById("logSearchField").value;
	var sTemp = "";
	if(theLogType=="40" && theLogField=="logAct"){
		sTemp = "<select id='logSearchKey' style='width:200px'>";
		sTemp += "<option value='40'>個人設定";
		sTemp += "<option value='41'>第一次登入";
		sTemp += "<option value='42'>重設後強制修改";
		sTemp += "<option value='43'>密碼過期";
		sTemp += "</select>";
	}else{
		sTemp = "<input type='text' id='logSearchKey' style='width:200px'>";
	}
	document.getElementById("spanLogSearchForm").innerHTML = sTemp;
}
//========點選「log備份管理」=============
function logBackupManager(){
	var logBackupYear = "";
	if(document.getElementById("logBackupYear")){
		logBackupYear = document.getElementById("logBackupYear").value;
	}
	dojoAjaxHref("logBackupManager.do?logBackupYear="+logBackupYear, "divLogMain");
}
function logStatistics(mode){
	document.getElementById("mode").value = mode;
	window.open("logStatistics.do?"+dojo.formToQuery("logQueryForm"));
}

//系統寄信紀錄-主進程列表
function mailSendLogIndex(pageNo = "1",taskType = "",sDate = "",eDate = "",keyword = ""){
	dojoAjaxHref(`mailSendLogIndex.do?pageNo=${pageNo}&taskType=${taskType}&sDate=${sDate}&eDate=${eDate}&keyword=${keyword}`);
}

//系統寄信紀錄-主進程列表-帶頁面上的參數
function mailSendLogList(pageNo = "1"){
	var taskType = document.getElementById("taskType")?.value ?? "";
	var sDate = document.getElementById("sDate")?.value ?? "";
	var eDate = document.getElementById("eDate")?.value ?? "";
	var keyword = document.getElementById("keyword")?.value ?? "";
	dojoAjaxHref(`mailSendLogIndex.do?pageNo=${pageNo}&taskType=${taskType}&sDate=${sDate}&eDate=${eDate}&keyword=${keyword}`);
}

//系統寄信紀錄-詳細列表
//這裡要帶入主進程列表的搜索條件，這樣在詳細列表頁面點返回主進程列表才不會丟失搜索條件
function mailSendLogDetail(pageNo = "1",taskUid = "",ListPageNo = "1",taskType = "",sDate = "",eDate = "",keyword = ""){
	dojoAjaxHref(`mailSendLogDetail.do?pageNo=${pageNo}&taskUid=${taskUid}&ListPageNo=${ListPageNo}&taskType=${taskType}&sDate=${sDate}&eDate=${eDate}&keyword=${keyword}`);
}

function mailSendLogResend(resendAll = false,pageNo = "1",taskUid = "",ListPageNo = "1",taskType = "",sDate = "",eDate = "",keyword = ""){
	if(confirm("確定要重送嗎？")){
		dojo.xhrPost({
			url: "mailSendLogResend.do",
			form: "mailResendForm",
			content: {resendAll: resendAll},
			handleAs: "json",
			load: function(response, ioArgs){
				if(response.success){
					alert("重送成功");
				}else{
					alert(response.message || "重送失敗");
				}
				mailSendLogDetail(pageNo, taskUid, ListPageNo, taskType, sDate, eDate, keyword);
			}
		});
	}
}
