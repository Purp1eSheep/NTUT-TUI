//====討論區管理============
function forumManager(){
	dojoAjaxHref("forumMgr.do");
	destroyDojoObject("divForumMgr");
}
//====上方功能列點選「討論區」============
function forumMain(){
	dojoAjaxHref("forumMain.do");
	destroyDojoObject("divForumMgr");
}
function forumMainTreeSwitch(){
	if(document.getElementById("forumMainTree").style.display == "none"){
		document.getElementById("forumMainTreeSwitchSpan").innerHTML = "«";
		document.getElementById("forumMainTree").style.display = "";
	}else{
		document.getElementById("forumMainTreeSwitchSpan").innerHTML = "»";
		document.getElementById("forumMainTree").style.display = "none";
	}
}
function forumTreeSpaceSwitch(key){
	var dom = document.getElementById("forumSpace"+key);
	if(document.getElementById("spaceTr"+key).style.display == "none"){
		dom.className = "startWithArrowDown";
		document.getElementById("spaceTr"+key).style.display = "";
	}else{ //======若資料夾下有資料，則「清空」資料==========
		dom.className = "startWithArrowRight";
		document.getElementById("spaceTr"+key).style.display = "none";
	}
}
//====點選某討論區，顯示「標題列表」============
function forumSubjectList(fw_dn, page, gem){
	dojoAjaxHref("forumSubjectList.do?fwDn="+encodeURIComponent(fw_dn)+"&page="+page+"&gem="+gem,"divForumMgr");
}
//================討論區排序===============
function forumSubjectListSort(fw_dn, page, gem,sortName, sortMode){
	dojoAjaxHref("forumSubjectList.do?fwDn="+encodeURIComponent(fw_dn)+"&page="+page+"&gem="+gem+"&sortName="+sortName+"&sortMode="+sortMode,"divForumMgr");
}
function forumMainForwardSubjectList(fw_dn){
	dojoAjaxHref("forumMain.do?fwDn="+encodeURIComponent(fw_dn)+"&forumSubjectList=");
}
function forumSubjectListPage(page){
	var theFwDn = document.getElementById("fwDn").value;
	var theGem = document.getElementById("gem").value;
	forumSubjectList(theFwDn, page, theGem);
}
//=====點選「發表新文章」，顯示文章輸入表格=============
function forumContentPost(dn){
	nbgDialogPopup("forumContentEdit.do?dn="+encodeURIComponent(dn), "編輯文章");
}
//=====點選「確定發表（新文章）」=============
function forumContentAdd(){
	var formPass = true; 
	var theForm = document.getElementById("forumForm");
	if(theForm.fcSubject.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「主題」。");
		theForm.fcSubject.focus();
		formPass = false;
	}else if(theForm.fcContent.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「內容」。");
		theForm.fcContent.focus();
		formPass = false;
	}
	if(formPass){
		document.getElementById("btnForumContentAdd").disabled = true;
		dojo.xhrPost({ 
			url: "forumContentAdd.do",
			form: theForm,
			load: function(response, ioArgs) {
				var param = response.split("/");
				//====分解參數param，0:訊息,1:fwDn=========
				forumSubjectList(param[1],'');
				nbgDialogClose();
				alert(param[0]);
			}
		});
	}
}
//====點選某文章標題，顯示相關回應文章============
function forumContentList(sNo){
	dojoAjaxHref("forumContentList.do?sNo="+sNo,"divForumMgr");
}
function forumMainForwardContentList(sNo){
	dojoAjaxHref("forumMain.do?sNo="+sNo+"&forumContentList=");
}
//=====點選「回覆文章」，顯示文章輸入表格=============
function forumContentResponseForm(sNo){
	var theMail = document.getElementById("masterMail").value;
	nbgDialogPopup("forumContentResponseForm.do?sNo="+sNo+"&mail="+encodeURIComponent(theMail), "回覆文章");
}
//=====點選「確定回覆（文章）」=============
function forumContentResponse(){
	var formPass = true;
	var theForm = document.getElementById("forumForm");
	if(theForm.fcSubject.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「主題」。");
		theForm.fcSubject.focus();
		formPass = false;
	}else if(theForm.fcContent.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「內容」。");
		theForm.fcContent.focus();
		formPass = false;
	}
	if(formPass){
		document.getElementById("btnForumContentResponse").disabled = true;
		dojo.xhrPost({ 
			url: "forumContentResponse.do",
			form: theForm,
			load: function(response, ioArgs) {
				try{
					let res = JSON.parse(response);
					forumContentList(document.getElementById("sNo").value);
					nbgDialogClose();
					alert(res.msg);
				} catch{
					forumContentList(document.getElementById("sNo").value);
					nbgDialogClose();
					alert(response);
				}
				
			}
		});
	}
}
//====顯示上傳介面===========
function forumUploadForm(quota){
	eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&jscript=eipFileUpload('forumUpload','"+quota+"')", "上傳檔案附件");
}
//====------以下為版主專用管理--------=====
//====修改主題==========
function forumSubjectMdyForm(fw_dn,s_no){
	eipDialogPopup("forumSubjectMdyForm.do?fwDn="+encodeURIComponent(fw_dn)+"&sNo="+s_no, "修改標題");
}
//====點選「確定修改（主題）」==========
function forumSubjectMdy(fw_dn, s_no){
	var theSubject = document.getElementById("subjectMdy");
	if(theSubject.value == ""){
		alert("請輸入「標題」。");
		theSubject.focus();
	}else{
		dojo.xhrPost({ 
			url: "forumSubjectMdy.do",
			form: "forumSubjectEditForm",
			content: {fwDn: fw_dn, sNo: s_no},
			load: function(response, ioArgs) {
				forumSubjectList(response,'');
				alert("修改成功！");
				eipDialogClose();
			}
		});
	}
}
//====刪除主題==========
function forumSubjectDel(fw_dn,s_no){
	if(confirm("是否確定刪除此主題與其下所有文章？")){
		dojo.xhrPost({ 
			url: "forumSubjectDel.do",
			content: {fwDn: fw_dn, sNo: s_no},
			load: function(response, ioArgs) {
				forumSubjectList(response,'');
			}
		});
	}
}
//====設定主題為精華==========
function forumSubjectGem(subjectId, key){
	var msg = key == "00" ? "是否將此主題移入精華推薦？" : "是否將此主題移出精華推薦？";
	if(confirm(msg)){
		dojo.xhrPost({ 
			url: "forumSubjectGem.do",
			content: {sNo: subjectId},
			load: function(response, ioArgs) {
				forumSubjectList(response,'');
			}
		});
	}
}
//====設定主題為置頂==========
function forumSubjectStick(subjectId, sticky){
	dojo.xhrPost({ 
		url: "forumSubjectStick.do",
		content: {id: subjectId, sticky: sticky},
		load: function(response, ioArgs) {
			forumSubjectList(response,'');
		}
	});
}
//====修改文章==========
function forumContentEdit(id){
	nbgDialogPopup("forumContentEdit.do?id=" + id, "修改文章");
}
//=====點選「確定修改（文章）」=============
function forumContentMdy(f_no){
	var formPass = true; 
	var theForm = document.getElementById("forumForm");
	if(theForm.fcSubject.value == ""){
		alert("請輸入「主題」。");
		theForm.fcSubject.focus();
		formPass = false;
	}else if(theForm.fcContent.value == ""){
		alert("請輸入「內容」。");
		theForm.fcContent.focus();
		formPass = false;
	}
	if(formPass){
		document.getElementById("btnForumContentMdy").disabled = true;
		dojo.xhrPost({ 
			url: "forumContentMdy.do",
			form: theForm,
			content: {fNo: f_no},
			load: function(response, ioArgs) {
				forumContentList(document.getElementById("sNo").value);
				nbgDialogClose();
				alert(response);
			}
		});
	}
}
//====刪除文章==========
function forumContentDel(fw_dn,f_no,s_no,subject){
	if(confirm("是否確定刪除此文章？")){
		dojo.xhrPost({ 
			url: "forumContentDel.do",
			content: {fwDn: fw_dn, sNo: s_no, subject: subject, fNo: f_no},
			load: function(response, ioArgs) {
				forumContentList(document.getElementById("sNo").value);
			}
		});
	}
}
//====點選「送出申請」======
function forumMemberApply(fw_dn, s_no){
	var dialog = dijit.byId("nbgDialog");
	dialog.href = "forumMemberApply.do?fwDn=" + encodeURIComponent(fw_dn) + "&sNo=" + s_no;
	dialog.refreshOnShow = true;
	dialog.refresh();
}
//====點選「會員管理」======
function forumMemberList(fw_dn){
	dojoAjaxHref("forumMemberList.do?fwDn="+encodeURIComponent(fw_dn), "divForumMgr");
}
//====點選「會員通過」========
function forumMemberPass(fw_dn,user_dn){
	dojo.xhrPost({ 
		url: "forumMemberPass.do",
		content: {fwDn: fw_dn, userDn: user_dn},
		load: function(response, ioArgs) {
			dojo.byId("floatingBoxParentContainer").innerHTML = response;
		}
	});
}
//====點選「會員刪除」========
function forumMemberDel(fw_dn,user_dn){
	if(confirm("確定移除此「會員」？")){
		var spaceId = document.getElementById("spaceId").value;
		dojo.xhrPost({ 
			url: "forumMemberDel.do",
			content: {spaceId: spaceId, fwDn: fw_dn, userDn: user_dn},
			load: function(response, ioArgs) {
				dojo.byId("floatingBoxParentContainer").innerHTML = response;
			}
		});
	}
}
//======新增會員=========
function forumMemberAdd(member_dn){
	var spaceId = document.getElementById("spaceId").value;
	var theFwDn = document.getElementById("fwDn").value;
	dojo.xhrPost({ 
		url: "forumMemberAdd.do",
		content: {spaceId: spaceId, fwDn: theFwDn, userDn: member_dn},
		load: function(response, ioArgs) {
			dojo.byId("floatingBoxParentContainer").innerHTML = response;
		}
	});
}
//=====點選組織節點 for 選「拒絕對象」========
function forumMemberDenyChk(){
	var theDns = orgtreeChkAll3(); //====程式位於box_oregtree.js=======
	if(theDns){
		eipDialogClose();
		forumMemberDeny(theDns);
	}
}
//======新增拒絕對象=========
function forumMemberDeny(member_dn){
	var theFwDn = document.getElementById("fwDn").value;
	dojo.xhrPost({ 
		url: "forumMemberDeny.do",
		content: {fwDn: theFwDn, userDn: member_dn},
		load: function(response, ioArgs) {
			dojo.byId("floatingBoxParentContainer").innerHTML = response;
		}
	});
}
//====刪除「拒絕」對象========
function forumMemberDenyDel(deny_dn, user_dn){
	if(confirm("確定移除此「拒絕對象」？")){
		dojo.xhrPost({ 
			url: "forumMemberDenyDel.do",
			content: {denyDn: deny_dn, userDn: user_dn},
			load: function(response, ioArgs) {
				dojo.byId("floatingBoxParentContainer").innerHTML = response;
			}
		});
	}
}
//=====點選組織節點 for 選版主========
function forumMasterAppend(){
	var theDns = orgtreeChkAll3();	//====程式位於box_oregtree.js=======
	eipDialogClose();
	dijit.byId("divForumWebForm").set("href", "forumMasterAppend.do?dns="+encodeURIComponent(theDns));
}
//=====刪除討論區版主========
function forumMasterRemove(dn){
	if(document.getElementById("master_" + dn) && document.getElementById("master_" + dn).value == ""){ //剛邀請就刪的直接整個拿掉
		var domParent = document.getElementById("divForumWebMaster");
		var domChild = document.getElementById("divForumWebMaster_" + dn);
		domParent.removeChild(domChild);
	}else{ //已經儲存後續修改才刪除的先拿掉表面
		document.getElementById("divForumWebMaster_" + dn).style.display = "none";
		document.getElementById("masterAct_" + dn).value = "DEL";
	}
}
//=====點選組織節點 for 選「會員」========
function forumMember(){
	var theDns = orgtreeChkAll3(); //====程式位於box_oregtree.js=======
	if(theDns){
		eipDialogClose();
		forumMemberAdd(theDns);
	}
}
//====內文搜尋============
function forumSearchForm(){
	eipDialogPopup("forumSearchForm.do", "討論區-內文搜尋");
}
//====開始搜尋============
function forumSearch(){
	var theStart = document.getElementById("searchDateS").value + " " + document.getElementById("searchTimeS").value;
	var theEnd = document.getElementById("searchDateE").value + " " + document.getElementById("searchTimeE").value;
	dojo.xhrPost({ 
		url: "forumSearch.do",
		form: "forumSearchSettingForm",
		content: {startDate: theStart, endDate: theEnd},
		load: function(response, ioArgs) {
			document.getElementById("divForumSearch").innerHTML = response;
			eipDialogClose();
		}
	});
}
function forumTagSearch(tagId){
	dojo.xhrPost({ 
		url: "forumSearch.do",
		content: {tagId: tagId},
		load: function(response, ioArgs) {
			document.getElementById("divForumSearch").innerHTML = response;
		}
	});
}
function forumSearchExport(){
	window.open("forumSearchExport.do");
}
//-----新版討論區管理------------
//=====點選「新增/修改討論區」=============
function forumWebEdit(space_id, fw_dn){
	var forumSettingsMgs = document.getElementById("forumSettingsMgs") ? document.getElementById("forumSettingsMgs").value : "討論區設定";
	
	destroyDojoObject("divForumWebForm");
	var type = document.getElementById("forumMgrType").value;
	nbgDialogPopup("forumWebEdit.do?fwDn="+fw_dn+"&type="+type+"&spaceId="+space_id, forumSettingsMgs);
}
//========點選「確定新增」========
function forumWebAdd(type){
	var theForm = document.getElementById("forumWebEditForm");
	if(theForm.fwName.value == ""){
		alert("請輸入「討論區名稱」。");
		theForm.fwName.focus();
	}else if(theForm.masterDn == undefined){
		alert("請選擇「討論區版主」。");
	}else{
		dojo.xhrPost ({
			url: "forumWebAdd.do",
			form: theForm,
			load: function (data) {
				if(type == 'master')
					forumMain();
				if(type == 'admin')
					forumManager();
				nbgDialogClose();
			},
			error: function (error) {
				alert("系統發生錯誤，請洽系統管理者。\n"+error);
			}
		});	
	}
}
//=====點選「確定修改」=============
function forumWebMdy(type){
	var theForm = document.getElementById("forumWebEditForm");
	dojo.xhrPost ({
		url: "forumWebMdy.do",
		form: theForm,
		load: function (data) {
			if(type == 'master')
				forumMain();
			if(type == 'admin')
				forumManager();
			nbgDialogClose();
		},
		error: function (error) {
			alert("系統發生錯誤，請洽系統管理者。\n"+error);
		}
	});	
}
//========點選「刪除」討論區========
function forumWebDel(fw_dn){
	var forumDeleteMgs = document.getElementById("forumDeleteMgs") ? "是否確定刪除此討論區？" : document.getElementById("forumDeleteMgs").value;

	if(confirm(forumDeleteMgs)){
		var theForm = document.getElementById("forumWebForm");
		theForm.fwDn.value = fw_dn;
		dojo.xhrPost ({
			url: "forumWebDel.do",
			form: theForm,
			load: function (data) {
				if(theForm.forumMgrType.value == "admin")
					forumManager();
				else
					forumMain();
			},
			error: function (error) {
				alert("系統發生錯誤，請洽系統管理者。\n"+error);
			}
		});	
	}
}
//=====點選「最新回應」=========
function forumBoxResponse(){
	dojoAjaxHref("forumBoxResponse.do","divForumBox");
}
//=====點選「最新發表」=========
function forumBox(){
	dojoAjaxHref("forumBox.do?isBox=false","divForumBox");
}
//========點選「關閉」========
function forumWebClose(fw_dn,fw_ask){
var forumCloseMgs = (document.getElementById("forumCloseMgs") == null) ? "是否確定關閉此討論區？" : document.getElementById("forumCloseMgs").value;
var forumOpenMgs = (document.getElementById("forumOpenMgs") == null) ? "是否確定開啟此討論區？" : document.getElementById("forumOpenMgs").value;
	var message = "";
	if(fw_ask == "2")
		message = forumOpenMgs;
	else
		message = forumCloseMgs;
	if(confirm(message)){
		dojo.xhrPost ({
			url: "forumWebClose.do",
			content: {forumMgrType: 'admin', fwDn: fw_dn, fwAsk: fw_ask},
			load: function (data) {
				if(document.getElementById("divForumOption")){
					forumManager();
				}else{
					forumMain();
				}
			},
			error: function (error) {
				alert("<fmt:message key='eip.systemErrorMsg'/>\n"+error);
			}
		});	
	}
}

//===============新版EIP5===================
//=====點選「確定發表（新主題）」=============
function forumContentAddEip5(){
	var formPass = true; 
	var theForm = document.getElementById("forumForm");
	if(theForm.fcSubject.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「主題」。");
		theForm.fcSubject.focus();
		formPass = false;
	}else if(theForm.fcContent.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「內容」。");
		theForm.fcContent.focus();
		formPass = false;
	}
	if(formPass){
		document.getElementById("btnForumContentAdd").disabled = true;
		dojo.xhrPost({ 
			url: "forumContentAdd.do",
			form: theForm,
			load: function(response, ioArgs) {
				var param = response.split("/");
				//====分解參數param，0:訊息,1:fwDn=========
				backToSubjectList(param[1]);
				notyf.open({
					type: 'info',
					message: param[0],
					position: {x:"center",y:"bottom"}
				});
			}
		});
	}
}
//=====新主題回復
function forumContentResponseEip5(formId){
	var formPass = true;
	var theForm = document.getElementById(formId);
	if(theForm.fcSubject.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「主題」。");
		theForm.fcSubject.focus();
		formPass = false;
	}else if(theForm.fcContent.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「內容」。");
		theForm.fcContent.focus();
		formPass = false;
	}
	if(formPass){
		//document.getElementById("btnForumContentResponse").disabled = true;
		dojo.xhrPost({ 
			url: "forumContentResponse.do",
			form: theForm,
			load: function(response, ioArgs) {
				let res = JSON.parse(response);
				dijit.byId("divForumMgr").refresh().then(()=>{
					location.href ="#fcContent"+res.fCountentId
				})
				notyf.open({
					type: 'info',
					message: "發表成功",
					position: {x:"center",y:"bottom"}
				});
			}
		});
	}
}
//=====回復修改
function forumContentMdyEip5(f_no,formId){
	var formPass = true; 
	var theForm = document.getElementById(formId);
	if(theForm.fcSubject.value == ""){
		alert("請輸入「主題」。");
		theForm.fcSubject.focus();
		formPass = false;
	}else if(theForm.fcContent.value == ""){
		alert("請輸入「內容」。");
		theForm.fcContent.focus();
		formPass = false;
	}
	if(formPass){
		dojo.xhrPost({ 
			url: "forumContentMdy.do",
			form: theForm,
			content: {fNo: f_no},
			load: function(response, ioArgs) {
				console.log(response);
				dijit.byId("divForumMgr").refresh();
				notyf.open({
					type: 'info',
					message: "修改成功",
					position: {x:"center",y:"bottom"}
				});
			}
		});
	}
}
//====刪除回復
function forumContentDelEip5(fw_dn,f_no,s_no,subject){
	try{
		removeSweetAlertShow("",{title:'確定刪除此項留言?'}).then((result)=>{
			if(result.isConfirmed){
				dojo.xhrPost({ 
					url: "forumContentDel.do",
					content: {fwDn: fw_dn, sNo: s_no, subject: subject, fNo: f_no},
					load: function(response, ioArgs) {
						dijit.byId("divForumMgr").refresh();
						notyf.open({
							type: 'info',
							message: "刪除成功",
							position: {x:"center",y:"bottom"}
						});
					}
				});
			}
			
		})
	}catch(e){
		if(confirm("是否確定刪除此回復？")){
			dojo.xhrPost({ 
				url: "forumContentDel.do",
				content: {fwDn: fw_dn, sNo: s_no, subject: subject, fNo: f_no},
				load: function(response, ioArgs) {
					dijit.byId("divForumMgr").refresh();
				}
			});
		}
	}
	
}
//====離開回復修改畫面
function forumContentEditFormCloseEip5(formId){
	let thisForm = document.getElementById(formId);
	let fileList = document.getElementById("divForumFiles");
	thisForm.querySelector("textarea[name='fcContent']").style.display='none';
	thisForm.querySelector("div[name='showContent']").style.display='block';
	thisForm.querySelector("div[name='upLoadFileBtn']").style.display='none';
	thisForm.style.border["width"]='0';
	thisForm.querySelector("div[name='forumContentBtnBox']").classList.remove("d-none");
	thisForm.querySelector("button[name='delBtn']").classList.remove("d-none");
	thisForm.querySelector("button[name='editBtn']").classList.remove("d-none");
	thisForm.querySelector("button[name='cancelBtn']").classList.add("d-none");
	thisForm.querySelector("button[name='saveBtn']").classList.add("d-none");
	for(let i=0; i<fileList.children.length;i++){
		if(fileList.children[i].getAttribute("name")=='showFile')
			continue;
		if(fileList.children[i].getAttribute("name")==""||fileList.children[i].getAttribute("name")==undefined){
			fileList.removeChild(fileList.children[i])
			i--
		}
	}
	for(let i=0; i<$("#"+formId+" div[name='showFile']").length; i++){
		$("#"+formId+" div[name='showFile']")[i].classList.remove("d-none");
	}
	for(let i=0; i<$("#"+formId+" div[name='editFile']").length; i++){
		$("#"+formId+" div[name='editFile']")[i].classList.add("d-none");
	}
	$("button[name='editBtn']").removeAttr('disabled');
	$("button[name='delBtn']").removeAttr('disabled');
	changeDivForumFiles('responseForm');
}
//=====進入回復修改畫面
function forumContentEditFormEip5(formId){
	changeDivForumFiles(formId);
	let thisForm = document.getElementById(formId);
	thisForm.querySelector("textarea[name='fcContent']").style.display='';
	thisForm.querySelector("div[name='showContent']").style.display='none';
	thisForm.querySelector("div[name='upLoadFileBtn']").style.display='flex';
	thisForm.style.border["width"]='1px';
	thisForm.querySelector("div[name='forumContentBtnBox']").classList.add("d-none");
	thisForm.querySelector("button[name='delBtn']").classList.add("d-none");
	thisForm.querySelector("button[name='editBtn']").classList.add("d-none");
	thisForm.querySelector("button[name='cancelBtn']").classList.remove("d-none");
	thisForm.querySelector("button[name='saveBtn']").classList.remove("d-none");
	for(let i=0; i<$("#"+formId+" div[name='showFile']").length; i++){
		$("#"+formId+" div[name='showFile']")[i].classList.add("d-none");
	}
	for(let i=0; i<$("#"+formId+" div[name='editFile']").length; i++){
		$("#"+formId+" div[name='editFile']")[i].classList.remove("d-none");
	}
	$("button[name='editBtn']").attr('disabled','true');
	$("button[name='delBtn']").attr('disabled','true')
}
//=====根據所在Form改變上傳檔案存取Div
function changeDivForumFiles(formId){
	if($("#divForumFiles")[0])
		$("#divForumFiles").attr("id","");
	if($("#filename")[0])
		$("#filename").attr("id","");
	if($("#fileUploadCover")[0])
		$("#fileUploadCover").attr("id","");
	if($("#uploadProgressZone")[0])
		$("#uploadProgressZone").attr("id","");
	$("#"+formId+" div[name='divForumFiles']")[0].id='divForumFiles';
	$("#"+formId+" input[name='filename[]']")[0].id='filename';
	$("#"+formId+" div[name='fileUploadCover']")[0].id='fileUploadCover';
	$("#"+formId+" div[name='uploadProgressZone']")[0].id='uploadProgressZone';
}

//=====刪除主題
function forumSubjectDelEip5(fw_dn, s_no, subject){
	try{
		removeSweetAlertShow(subject).then((result)=>{
			if(result.isConfirmed){
				dojo.xhrPost({ 
					url: "forumSubjectDel.do",
					content: {fwDn: fw_dn, sNo: s_no},
					load: function(response, ioArgs) {
						dijit.byId("divForumMgr").refresh();
					}
				});
			}
		})
	}catch(e){
		if(confirm("是否確定刪除此主題與其下所有文章？")){
			dojo.xhrPost({ 
				url: "forumSubjectDel.do",
				content: {fwDn: fw_dn, sNo: s_no},
				load: function(response, ioArgs) {
					forumSubjectList(response,'');
				}
			});
		}
	}
}
//=====搜尋功能
function forumSearchEip5(){
	let keyword = $("#forumSearchKeyword").val();
	dojoAjaxHref("forumSearch.do?forumSearchTarget=1&forumSearchKeyword="+keyword, "divForumMgr");
	/*dojo.xhrPost({ 
		url: "forumSearch.do?forumSearchTarget=1",
		form: "forumSearchSettingForm",
		content: {startDate: theStart, endDate: theEnd},
		load: function(response, ioArgs) {
			console.log(response);
		}
	});*/
}

//=====點選「新增/修改討論區」=============
function forumWebEditEip5(space_id, fw_dn){
	var forumSettingsMgs = document.getElementById("forumSettingsMgs") ? document.getElementById("forumSettingsMgs").value : "討論區設定";
	
	destroyDojoObject("divForumWebForm");
	var type = document.getElementById("forumMgrType").value;
	let dialogFun = fw_dn ? 'forumWebMdyEip5()' : 'forumWebAddEip5()';
	dialogShow("forumWebEdit.do?fwDn="+fw_dn+"&type="+type+"&spaceId="+space_id, forumSettingsMgs, '', '', dialogFun);
}
function forumMasterAppendEip5(){
	var theDns = orgtreeChkAll3();	//====程式位於box_oregtree.js=======
	dialogHide2();
	dojo.xhrPost({ 
		url: "forumMasterAppend.do",
		content: {dns: theDns},
		load: function(response, ioArgs) {
			let res = JSON.parse(response);
			let masterList = $("#divForumWebMaster");
			console.log(res);
			let personDom = "";
			res.entryList.forEach((val, index)=>{
				if(!document.getElementById("divForumWebMaster_"+val.dn.toLowerCase())){
					personDom += '<div id="divForumWebMaster_'+val.dn.toLowerCase()+'" class="grey-box m-1">';
					personDom += 	'<div class="photo-img" style="width:30px; height:30px;">';
					personDom += 		'<img src="photoView.do?realname='+val.ldapPhoto+'&showName='+val.givenName+'&id='+val.cn+'" onerror="this.src=\'images/portal/images/avatar.jpg\'" alt="" style="max-width:100%; max-height:100%; border-radius:50%;">';
					personDom += 	'</div>';
					personDom += 	'<div class="text-ellipsis -webkit-text-ellipsis align-middle mx-2">'+val.givenName+'</div>';
					personDom += 	'<input type="hidden" name="masterName" value="'+val.givenName+'">';
					personDom += 	'<input type="hidden" name="masterAct" value="add">';
					personDom += 	'<input type="hidden" name="masterUid" value="'+val.cn+'">';
					personDom += 	'<input type="hidden" name="masterDn" value="'+val.dn.toLowerCase()+'">';
					personDom += 	'<button type="button" class="ms-auto btn-close btn-close-rounded" onclick="forumMasterRemoveEip5(this.parentElement)"></button>';
					personDom += '</div>';
				}
			})
			masterList.html(masterList.html()+personDom);
		}
	});
}

function forumMasterRemoveEip5(personDom){
	let personList = personDom.parentElement;
	personList.removeChild(personDom);
}

//=====點選「確定修改」=============
function forumWebMdyEip5(){
	var theForm = document.getElementById("forumWebEditForm");
	dojo.xhrPost ({
		url: "forumWebMdy.do",
		form: theForm,
		load: function (data) {
			dijit.byId("divForumMgr").refresh();
			dialogHide();
		},
		error: function (error) {
			alert("系統發生錯誤，請洽系統管理者。\n"+error);
		}
	});	
}
//========點選「確定新增」========
function forumWebAddEip5(){
	var theForm = document.getElementById("forumWebEditForm");
	if(theForm.fwName.value == ""){
		alert("請輸入「討論區名稱」。");
		theForm.fwName.focus();
	}else if(theForm.masterDn == undefined){
		alert("請選擇「討論區版主」。");
	}else{
		dojo.xhrPost ({
			url: "forumWebAdd.do",
			form: theForm,
			load: function (data) {
				dijit.byId("divForumMgr").refresh();
				dialogHide();
			},
			error: function (error) {
				alert("系統發生錯誤，請洽系統管理者。\n"+error);
			}
		});	
	}
}
//========點選「刪除」討論區========
function forumWebDelEip5(fw_dn, fw_name){
	var forumDeleteMgs = "是否確定刪除此討論區？";
	
	try{
		removeSweetAlertShow(fw_name).then((result)=>{
			if(result.isConfirmed){
				dojo.xhrPost ({
					url: "forumWebDel.do",
					content: {
						fwDn: fw_dn,
						forumMgrType: 'admin',
						fwAsk: ''
					},
					load: function (data) {
						dijit.byId("divForumMgr").refresh();
					},
					error: function (error) {
						alert("系統發生錯誤，請洽系統管理者。\n"+error);
					}
				});	
			}
		})
	} catch(e){
		if(confirm(forumDeleteMgs)){
			var theForm = document.getElementById("forumWebForm");
			theForm.fwDn.value = fw_dn;
			dojo.xhrPost ({
				url: "forumWebDel.do",
				content: {
						fwDn: fw_dn,
						forumMgrType: 'admin',
						fwAsk: ''
				},
				load: function (data) {
					console.log(data);
					dijit.byId("divForumMgr").refresh();
				},
				error: function (error) {
					alert("系統發生錯誤，請洽系統管理者。\n"+error);
				}
			});	
		}
	}
	
}