function flowIndex(fromView){
	if(fromView == undefined || fromView == '')
		fromView = "flowSearch";
	dojoAjaxHref("flowIndex.do?fromView=" + fromView);
}
function flowAgentConfigForm(){
	dojoAjaxHref("flowAgentConfigForm.do", "divContent");
}
function agentSelect(org_type, org_name, org_dn){
	var theForm = document.getElementById("agentForm");
	if(org_type != "PERSON"){
		//====點選非單位=====
		alert("請選擇「人員」。");
	}else{
		var idx = org_dn.indexOf(",");
		var uid = org_dn.substring(3,idx);
		
		theForm.agentName.value = org_name;
		theForm.agentUid.value = uid;	
		theForm.agentDn.value = org_dn;
		document.getElementById("spanAgentName").innerHTML = org_name;	
		eipDialogClose();
	}
}
function applyAgentSelect(org_type, org_name, org_dn){
	var theForm = document.getElementById("agentForm");
	if(org_type != "PERSON"){
		//====點選非單位=====
		alert("請選擇「人員」。");
	}else{
		var idx = org_dn.indexOf(",");
		var uid = org_dn.substring(3,idx);
		
		theForm.applyName.value = org_name;
		theForm.applyUid.value = uid;	
		theForm.applyDn.value = org_dn;
		document.getElementById("spanApplyName").innerHTML = org_name;	
		eipDialogClose();
	}
}
function flowAgentSave(){
	var theForm = document.agentForm;
	var sDate = document.getElementById("agentSDate").value + " " + document.getElementById("agentSTime").value;
	var eDate = document.getElementById("agentEDate").value + " " + document.getElementById("agentETime").value;
	var pass = false;
	var fromView = document.getElementById("fromView").value;
	var eDateCompare = new Date(eDate);
	if(document.getElementById("agentSDate").value.replace(/[\s　]+/g, "")==''){
		alert("請選擇「代理起始日期」。");
		return;
	}else if(document.getElementById("agentSTime").value.replace(/[\s　]+/g, "")==''){
		alert("請輸入「代理起始時間」。");
		return;
	}else if(document.getElementById("agentEDate").value.replace(/[\s　]+/g, "")==''){
		alert("請選擇「代理結束日期」。");
		return;
	}else if(document.getElementById("agentETime").value.replace(/[\s　]+/g, "")==''){
		alert("請輸入「代理結束時間」。");
		return;
	}else if(theForm.agentName.value.replace(/[\s　]+/g, "")==''){
		alert("請選擇「代理人」。");
		return;
	}else if ( sDate > eDate){
		alert("代理起始時間不可比結束時間晚。");
		return;
	}else if ( eDateCompare.valueOf() < (new Date()).valueOf()){
		alert("結束時間不可比現在時間晚。");
		return;
	}
	pass = true;
	if(pass){
		dojo.xhrPost({
			url: "flowAgentSave.do",
			form: theForm,
			content:{sDate : sDate,
				     eDate : eDate},
		    handleAs:"json",
			load: function(response, ioArgs) {
				alert(response.responseStr);
				if(response.fromView == 'agentSearch'){
					nbgDialogClose();
					flowAgentSearch();
				}else{
					flowAgentConfigForm();
				}
			}
		});
	}
}	
function flowSearch(fromView){
	dojoAjaxHref("flowSearch.do?fromView=" + fromView, "divContent");
}
function flowSearchList(pageNo){
	if(document.getElementById("flowBackPage") != null)
		document.getElementById("flowBackPage").value = pageNo;
	var applySDateTime = document.getElementById("applySDate").value + " " + document.getElementById("applySTime").value;
	var applyEDateTime = document.getElementById("applyEDate").value + " " + document.getElementById("applyETime").value; 
	//dojoAjaxHref("flowSearchList.do?pageNo=" + pageNo + "&applySDateTime="+applySDateTime+"&applyEDateTime="+applyEDateTime+"&" + dojo.formToQuery("flowSearchForm"), "divFlowSearchList");
	var listContainer = dijit.byId("divFlowSearchList");
	listContainer.setHref("flowSearchList.do?pageNo=" + pageNo + "&applySDateTime="+applySDateTime+"&applyEDateTime="+applyEDateTime+"&" + dojo.formToQuery("flowSearchForm"), "divFlowSearchList");
}
//返回搜尋頁，不清除查詢條件
function flowSearchListBack(pageNo){
	document.getElementById("divFlowSearch").style.display = "";
	var flowBackPage = document.getElementById("flowBackPage") != null ? document.getElementById("flowBackPage").value : '';
	flowSearchList(flowBackPage);
}
function flowExportList(pageNo){
	var applySDateTime = document.getElementById("applySDate").value + " " + document.getElementById("applySTime").value;
	var applyEDateTime = document.getElementById("applyEDate").value + " " + document.getElementById("applyETime").value; 
	window.open("flowSearchList.do?pageNo=" + pageNo + "&applySDateTime="+applySDateTime+"&applyEDateTime="+applyEDateTime+"&export=true&" + dojo.formToQuery("flowSearchForm"), "divFlowSearchList");
}
function flowSearchSortList(sortName, sortMode){
	var applySDateTime = document.getElementById("applySDate").value + " " + document.getElementById("applySTime").value;
	var applyEDateTime = document.getElementById("applyEDate").value + " " + document.getElementById("applyETime").value; 
	dojoAjaxHref("flowSearchList.do?sortName="+sortName+"&sortMode="+sortMode+"&applySDateTime="+applySDateTime+"&applyEDateTime="+applyEDateTime+"&" + dojo.formToQuery("flowSearchForm"), "divFlowSearchList");
}
function flowIngList(pageNo){
	dojoAjaxHref("flowIngList.do?pageNo=" + pageNo, "divContent");
}
function flowCheckedList(pageNo){
	dojoAjaxHref("flowCheckedList.do?pageNo=" + pageNo, "divContent");
}
function flowMgrSelect(org_type, org_name, org_dn){
	 if(org_type != "PERSON"){
	  //====點選非單位=====
	  alert("請選擇「人員」。");
	 }else{
		 dojo.xhrPost({
				url: "flowAgentCheck.do",
				content:{flowMgrName : org_name,
						 flowMgrDn : org_dn},
				handleAs : "json",
				load: function(response, ioArgs) {
					if(response.responseStr == "SUCCESS"){
						var agent =""; 
						if(response.hasAgent)
							 agent ="(代理人)";
						 document.getElementById("flowMgrName").value = response.flowMgrName;
						 document.getElementById("flowMgrDn").value = response.flowMgrDn; 
						 document.getElementById("divFlowMgr").innerHTML = response.flowMgrName + agent; 
						 eipDialogClose();
					}else{
						alert("系統發生錯誤，請聯絡系統管理者。");
					}
				}
			});
	 }
}
function flowAgentCancel(){
	var theForm = document.getElementById("agentForm");
	var agentDn = document.getElementById("agentDn").value;
	var fromView = document.getElementById("fromView").value;
	 dojo.xhrPost({
		url: "flowAgentCancel.do",
		content:{agentDn : agentDn},
		handleAs : "json",
		load: function(response, ioArgs) {
			if(response.responseStr=="SUCCESS"){
				theForm.agentName.value = "";
				theForm.agentUid.value = "";	
				theForm.agentDn.value = "";
				document.getElementById("spanAgentName").innerHTML = "";	
				alert("取消代理人成功。");
			}else{
				alert("系統發生錯誤，請聯絡系統管理者。");
			}
			if(fromView == 'agentSearch'){
				nbgDialogClose();
				flowAgentSearch();
			}else{
				flowAgentConfigForm();
			}
		}
	});
}
function flowMgrAgentCancel(agentDn, applyUid, applyName){
	 if(confirm("是否取消"+applyName+"的代理人設定?")){
		 dojo.xhrPost({
				url: "flowAgentCancel.do",
				content:{agentDn : agentDn, applyUid: applyUid},
				handleAs : "json",
				load: function(response, ioArgs) {
					if(response.responseStr=="SUCCESS"){
						alert("取消代理人成功。");
					}else{
						alert("系統發生錯誤，請聯絡系統管理者。");
					}
					nbgDialogClose();
					flowAgentSearch();
				}
			});
	 }
}
function flowOrgAdminMain(){
	dojoAjaxHref("flowOrgAdminMain.do", "divContent");
}
function flowOrgAdminPop(){
	eipDialogPopup("flowOrgAdminTree.do","選擇機關管理者")
}
function flowOrgAdminAdd(){
	var theDns = orgtreeChkAll3();
	if (theDns) {
		eipDialogClose();
		//var sysId = document.getElementById("sysId").value;
		//var role = document.getElementById("role").value;
		dojo.xhrPost({
			url : "flowOrgAdminAdd.do",
			content : {
				masterDns : theDns
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				if(response.responseStr.indexOf("SUCCESS") != -1){
					flowOrgAdminMain();
				}else{
					alert(response.responseStr);
				}
			}
		});
	}
}
function flowOrgAdminDel(dn) {
	//實際刪除
	dojo.xhrPost({
		url : "flowOrgAdminDel.do",
		content : {
			dn : dn
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if(response.responseStr.indexOf("SUCCESS") != -1){
				//頁面刪除
				var obj = document.getElementById(dn);
				var container = obj.parentNode; 
				container.removeChild(obj); 
			}else{
				alert(response.responseStr);
			}
		}
	});
}
//機關管理者點選退件
function flowMgrReturn(flowId, url, eipId, custom="none"){
	var checkOpinion = "管理者將表單退申請人";
	if(custom!=="none"){
		try{
			let customFunction = custom+"flowMgrReturn('"+flowId+"','"+url+"','"+eipId+"')";
			eval(customFunction);
			return false;
		}catch(error){
			if (error instanceof ReferenceError) {
				custom = "none";
			}else{
				console.log(error);
				return false;
			}
		}
	}
	if(confirm("確定將表單：【" + flowId + "】退回申請人?")){
		dojo.xhrPost({ 
			url: url+"Save.do",
			content: {id: eipId, action: "退件", checkOpinion: checkOpinion},
			handleAs : "json",
			load: function(response, ioArgs){
				alert(response.returnMsg);
				flowSearch('flowMgrSearch');
			}
		});
	}
	
}
//代理人搜尋
function flowAgentSearch(){
	dojoAjaxHref("flowAgentSearch.do", "divContent");
}
function flowAgentSearchList(pageNo){
	var startDateTime = document.getElementById("startDate").value + " " + document.getElementById("startTime").value;
	var endDateTime = document.getElementById("endDate").value + " " + document.getElementById("endTime").value; 
	dojoAjaxHref("flowAgentSearchList.do?pageNo=" + pageNo + "&startDateTime="+startDateTime+"&endDateTime="+endDateTime+"&" + dojo.formToQuery("flowAgentSearchForm"), "divFlowAgentSearchList");
}
function flowAgentSearchSortList(sortName, sortMode){
	var startDateTime = document.getElementById("startDate").value + " " + document.getElementById("startTime").value;
	var endDateTime = document.getElementById("endDate").value + " " + document.getElementById("endTime").value;
	dojoAjaxHref("flowAgentSearchList.do?sortName="+sortName+"&sortMode="+sortMode+"&startDate="+startDate+"&endDate="+endDate+"&" + dojo.formToQuery("flowAgentSearchForm"), "divFlowAgentSearchList");
	/*dojo.xhrPost({ 
		url: "flowAgentSearchList.do",
		content: {sortName: sortName, sortMode: sortMode},
		form:"flowAgentSearchForm",
		load: function(response, ioArgs) {
			dojo.byId("divFlowAgentSearchList").innerHTML = response;
		}
	});*/
}
function flowMgrAgentForm(applyUid){
	nbgDialogPopup("flowAgentConfigForm.do?applyUid="+applyUid+"&fromView=agentSearch","設定代理人");
}
function flowDeclare(sysId,nextStep){
	dojoAjaxHref("flowDeclare.do?sysId="+sysId+"&flowNextPage="+nextStep);
}
function flowSearchDeptPop() {
	eipDialogPopup('orgtreeOrgOuIndex.do?excuteFunction=flowSearchDeptSelected', '選擇單位');
}
//===表單管理選擇組織機關單位(單選)===
function flowSearchDeptSelected(orgType, orgName, orgDn) {
	//alert("機關單位DN："+orgDn);
	//alert("機關單位名稱："+orgName);
	if(orgType=='GROUP'){
		alert("請勿選擇群組");
		return;
	}
	document.getElementById("spanFlowSearchDept").innerHTML  = orgName+"<a href='javascript:flowDelSearchDept()' class='eipDropIcon eipIcon' style='float:right;' title='刪除單位'></a>";
	
	var ptr1 = orgDn.indexOf("=");
	var ptr2 = orgDn.indexOf(",");
	var orgOu = orgDn.substring(ptr1 + 1, ptr2);
	//只需單位ou
	document.getElementById("searchDn").value  = orgOu;
	eipDialogClose();
}
//===表單管理清除單位===
function flowDelSearchDept(){
	document.getElementById("spanFlowSearchDept").innerHTML = "";
	document.getElementById("searchDn").value  = "";
}
//批次同意checkbox全選
function flowBatchSelectAll(obj, cName) {
	var checkboxs = document.getElementsByName(cName);
	for (var i = 0; i < checkboxs.length; i++) {
		var container = checkboxs[i].parentNode;
		if(container.style.display != 'none'){
			checkboxs[i].checked = obj.checked;
		}
	}
}
//批次同意送出
function flowBatchApprove(){
	var pass = false;
	var checkboxs = document.getElementsByName("flowBatchSelect");
	for (var i = 0; i < checkboxs.length; i++) {
		if(checkboxs[i].checked == true){
			pass = true;
		}
	}
	if(pass){
		if (confirm("批次審核功能只針對「確認」動作表單進行批次審核，其他動作表單請個別審核!!")){
			var theForm = document.getElementById("flowSearchListForm");
			document.getElementById("flowBatchButton").disabled = true;
		  	dojo.xhrPost({
				url : "flowBatchApprove.do",
				form : theForm,
				handleAs : "json",
				load : function(response, ioArgs) {
					if(!response.success){
						alert(response.returnMsg);
					}else{
						alert("批次確認成功。");
					}
					dijit.byId("divContent").refresh();
				}
			});
		}
	}else{
		alert("請勾選要進行批次審核列表表單!");
	}
}
//寄發修改通知
/*
function flowSendNotification(flowId){
	if (confirm("確定寄發修改通知給申請人?")){
		var theForm = document.getElementById("flowSearchListForm");
		document.getElementById("btnSendMail").disabled = true;
	  	dojo.xhrPost({
			url : "flowSendNotification.do",
			form : theForm,
			handleAs : "json",
			load : function(response, ioArgs) {
				if(!response.success){
					alert(response.returnMsg);
				}else{
					alert("已寄發通知給申請人。");
				}
			}
		});
	}
}*/
function flowSignDetail(logId){
	eipDialogPopup('flowSignDetail.do?logId='+logId, '驗簽資訊');
}
function changeRowColor(div) {
  // 移除所有行的 active 樣式
  const containers = document.querySelectorAll('.status-container');
  containers.forEach(container => container.classList.remove('active'));

  // 為被點擊的行新增 active 樣式
  div.classList.add('active');
}
