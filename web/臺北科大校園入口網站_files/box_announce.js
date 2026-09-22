//========點選「公告管理」=============
function announceManager(){
	dojoAjaxHref("announceManager.do");
	destroyDojoObject("divAnnounceContent");
}
//========點選上方功能列之「公告」=============
function announceMain(){
	dojoAjaxHref("announceMain.do");
	destroyDojoObject("divAnnounceContent");
}
//===點選公告搜尋====
function announceSearchForm(){
	dijit.byId("announceSearchDialog").titleNode.innerHTML = "公告進階搜尋";
	dijit.byId("announceSearchDialog").show();
}
function announceSearch(){
	if(document.getElementById("v11")){
		document.getElementById("v11").checked = true;
	}else{
		document.getElementById("view").value = "1";
	}
	var kw = document.getElementById('keyword').value = document.getElementById('announceSearchKeyword').value;
	var at = document.getElementById('annType').value = document.getElementById('announceSearchType').value;
	var cn = document.getElementById('colName').value = document.getElementById('announceSearchColumn').value;
	var ds = document.getElementById('txtStartDate').value = document.getElementById('dojoDateStart').value;
	var de = document.getElementById('txtEndDate').value = document.getElementById('dojoDateEnd').value;
	if(at == 0 && ds.replace(/[\s　]+/g, "")=='' && de.replace(/[\s　]+/g, "")=='' && (kw.replace(/[\s　]+/g, "")=='' || kw.replace(/[\s　]+/g, "")=='請輸入關鍵字')){
		alert("請至少設定一個搜尋條件....");
	}else if(isNaN(ds)||isNaN(de)){
		alert("日期格式錯誤,請輸入西元年月日八位數字。");
	}else if(ds.replace(/[\s　]+/g, "")!='' && de.replace(/[\s　]+/g, "")!='' && ds>de){
		alert("起始日期不應大於結束日期。");
	}else{
		document.getElementById("returnAnnounceMain").style.display = "";
		dijit.byId("divAnnounceContent").set("href", "announceList.do?"+dojo.formToQuery("annSearchForm")+"&key=1");
		dijit.byId("announceSearchDialog").hide();
	}
}
function announceSearchCancel(){
	document.getElementById('view').value = "0";
	document.getElementById('keyword').value = "";
	document.getElementById('annType').value = "";
	document.getElementById('colName').value = "";
	document.getElementById('txtStartDate').value = "";
	document.getElementById('txtEndDate').value = "";
	announceList();
}
//========點選「版主維護」，顯示「公告」會員=============
function announceMemberList(dn){
	var btns = document.getElementsByName("backList");
	for(var i = 0; i < btns.length; i++){
		btns[i].click();
	}
	var ou = dn.substring(dn.indexOf("=") + 1, dn.indexOf(","));
	var param = "?announceDn="+encodeURIComponent(dn);
	dojoAjaxHref("announceMemberList.do"+param,	getAnnDiv(ou));
}
//========版主點選「新增公告」=============
function announceContentMaster(dn, annType_dn, annType_ou){
	var param = "?announceDn="+encodeURIComponent(dn)+"&parentDn="+encodeURIComponent(annType_dn)+"&annType="+encodeURIComponent(annType_ou);
	
	var announceNewMgs = (document.getElementById("announceNewMgs") == null) ? "新增公告" : document.getElementById("announceNewMgs").value;
	var announceMdyMgs = (document.getElementById("announceMdyMgs") == null) ? "修改公告" : document.getElementById("announceMdyMgs").value;
	
	nbgDialogPopup("announceItemForm.do"+param, (dn == '') ? announceNewMgs : announceMdyMgs);
}
//========版主新增/修改公告，點選「確定新增」=============
function announceItemMdy(dn, annType_dn, annType_ou){
	document.getElementById("divAnnBtn").style.display = "none";
	document.getElementById("divAnnMsg").style.display = "";
	var inputTittleMgs = (document.getElementById("inputTittleMgs") == null) ? "請輸入「標題」。" : document.getElementById("inputTittleMgs").value;
	var inputContentMgs = (document.getElementById("inputContentMgs") == null) ? "請輸入「內容」。" : document.getElementById("inputContentMgs").value;
	var dateValidateMgs = (document.getElementById("dateValidateMgs") == null) ? "抱歉！公告結束日期必須比起始日期晚，請重新確認。" : document.getElementById("dateValidateMgs").value;

	var theForm = document.getElementById("announceItemForm");
	if(document.getElementById("wysiwygannItemCont")){ //====判斷是否有HTML編輯=====
		theForm.annItemCont.value = document.getElementById("wysiwygannItemCont").contentWindow.document.body.innerHTML;
	}
	if(theForm.annItemSbj.value == ""){
		//alert("請輸入「標題」。");
		alert(inputTittleMgs);
		document.getElementById("divAnnBtn").style.display = "";
		document.getElementById("divAnnMsg").style.display = "none";
	}else if(theForm.annItemCont.value == ""){
		//alert("請輸入「內容」。");
		alert(inputContentMgs);
		document.getElementById("divAnnBtn").style.display = "";
		document.getElementById("divAnnMsg").style.display = "none";
	}else if(theForm.annPublishDate.value == "" || theForm.annDeadlineDate.value == ""){
		alert("日期不能為空白。");
		document.getElementById("divAnnBtn").style.display = "";
		document.getElementById("divAnnMsg").style.display = "none";
	}else if(theForm.annPublishTime.value == "" || theForm.annDeadlineTime.value == ""){
		alert("時間不能為空白。");
		document.getElementById("divAnnBtn").style.display = "";
		document.getElementById("divAnnMsg").style.display = "none";
	}else{
		var publish = document.getElementById("annPublishDate").value + " " + document.getElementById("annPublishTime").value;
		var deadline = document.getElementById("annDeadlineDate").value + " " + document.getElementById("annDeadlineTime").value;
		if(publish > deadline){
			//alert("抱歉！公告結束日期必須比起始日期晚，請重新確認。");
			alert(dateValidateMgs);
			document.getElementById("divAnnBtn").style.display = "";
			document.getElementById("divAnnMsg").style.display = "none";
		}else{
			dojo.xhrPost({ 
				url: "announceItemMdy.do",
				form: theForm,
				content: {announceDn: dn, parentDn: annType_dn, publish: publish, history: deadline},
				load: function(response, ioArgs){
					if(dijit.byId(getAnnDiv(annType_ou)).hasChildren()){
						dijit.byId(getAnnDiv(annType_ou)).refresh();
					}else{
						announceRefresh(annType_dn,annType_ou);
					}
					alert(response);
					nbgDialogClose();
				}
			});
		}
	}
}
//========刪除公告，點選「刪除」=============
function announceItemDel(dn, annType_dn, annType_ou){
	var announceDelete = (document.getElementById("announceDelete") == null) ? "確定刪除此公告？" : document.getElementById("announceDelete").value;
	if(confirm(announceDelete)){
		dojo.xhrPost({ 
			url: "announceItemDel.do",
			content: {announceDn: dn},
			load: function(response, ioArgs){
				dijit.byId(getAnnDiv(annType_ou)).refresh();
			}
		});
	}
}
function announceRefresh(dn, ou){
	dijit.byId(getAnnDiv(ou)).set("href", "announceListNext.do?" + dojo.formToQuery("annSearchForm") + "&dn=" + encodeURIComponent(dn));
}
//======刪除版主=========
function announceMasterDel(master_dn){
	if(confirm("確定要刪除此版主？")){
		var dn = document.getElementById("announceDn").value;
		var ou = dn.substring(dn.indexOf("=") + 1, dn.indexOf(","));
		dojo.xhrPost({
			url: "announceMasterDel.do",
			content: {announceDn: dn, masterDn: master_dn},
			load: function(response, ioArgs){
				dijit.byId(getAnnDiv(ou)).refresh();
			}
		});
	}
}
//=====開放所有人========
function announceMemberAny(){
	var dn = document.getElementById("announceDn").value;
	var ou = dn.substring(dn.indexOf("=") + 1, dn.indexOf(","));
	dojo.xhrPost({ 
		url: "announceMemberAdd.do",
		content: {announceDn: dn, userDn: "[ANY]"},
		load: function(response, ioArgs){
			dijit.byId(getAnnDiv(ou)).refresh();
		}
	});
}
//======刪除會員=========
function announceMemberDel(member_dn){
	if(confirm("確定要刪除此會員？")){
		var dn = document.getElementById("announceDn").value;
		var ou = dn.substring(dn.indexOf("=") + 1, dn.indexOf(","));
		dojo.xhrPost({ 
			url: "announceMemberDel.do",
			content: {announceDn: dn, userDn: member_dn},
			load: function(response, ioArgs){
				dijit.byId(getAnnDiv(ou)).refresh();
			}
		});
	}
}
/*
//======類別名稱存檔=========
function announceTypeNameMdy(){
	var theAnnDn = document.getElementById("announceDn").value;
	var theAnnName = document.getElementById("announceTypeName").value;
	dojo.xhrPost({ 
		url: "announceTypeNameMdy.do",
		content: {announceDn: theAnnDn, announceTypeName: theAnnName},
		load: function(response, ioArgs) {
			var param = response.split("/");
			//====分解參數param，0:訊息,1:announceDn=========
			alert(param[0]);
			announceMemberList(param[1]);
		}
	});
}
*/
//====顯示公告popup====
function announceItemShow(sn, title){
	if(document.getElementById("dialogModal")){
		dialogShow("announceItemShow.do?serialNo="+sn, title, "modal-lg");
	}else{
		eipDialogPopup("announceItemShow.do?serialNo="+sn, "公告內容");
	}
}
//====顯示公告popup（登入頁）====
function announcePublicShow(ann_no){
	popMouseX = mousex-300;
	popMouseY = mousey-100;
	popupForm("announcePublicShow.do?serialNo="+ann_no, "公告內容", 600, popMouseX, popMouseY, 1);
}
//====顯示公告上傳介面====
function announceUploadForm(quota){
	eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&jscript=eipFileUpload('announceUpload','"+quota+"')", "上傳公告附件");
}
//====列印====
function announceItemPrintWin(serial_no){
	var winAnn = window.open("announceItemPrintWin.do?serialNo="+serial_no,"winAnn","left=100,top100,width=600,height=400,resizable=yes,scrollbars=yes");
	winAnn.focus();
}
function announceItemPrint(serial_no){
	dojo.xhrPost({ 
		url: "announceItemShow.do",
		content: {serialNo: serial_no, print: "TRUE"},
		load: function(response, ioArgs){
			document.getElementById("divAnnouncePrint").innerHTML = response;
			print();
		}
	});
}
//========顯示「公告」清單=============
function announceList(){
	dijit.byId("divAnnounceContent").set("href", "announceList.do?"+dojo.formToQuery("annSearchForm"));
}
function annPageList(pageNo){
	if(document.getElementById("totalPage") != null && pageNo > document.getElementById("totalPage").value){
		alert("已超過總頁數");
	}else{
		dijit.byId("divAnnounceContent").set("href", "announceList.do?"+dojo.formToQuery("annSearchForm")+"&key="+document.getElementById('keyAct').value+"&page="+pageNo);
	}
}
function annListNext(dn, ou){
	var annNext = document.getElementById(getAnnDiv(ou));
	if(annNext.style.display == "none"){
		if(dijit.byId(getAnnDiv(ou)).getChildren().length > 0){
			dijit.byId(getAnnDiv(ou)).refresh();
		}else{
			announceRefresh(dn, ou);
		}
		annNext.style.display = "";
	}else{
		annNext.style.display = "none";
	}
}
function announceReaderList(announceId, title){
	nbgDialogPopup("announceReaderList.do?id=" + announceId, "「" + title + "」已讀名單");
}
//====點選置頂====
function annStickOnTop(sn, annType_ou){
	var btnValue = dijit.byId("btnSticky" + sn).label;
	dojo.xhrPost({ 
		url: "announceItemMdy.do",
		content: {sn: sn, btnValue: btnValue},
		load: function(response, ioArgs){
			btnValue = response;
			dijit.byId(getAnnDiv(annType_ou)).refresh();
		}
	});
}
//====點選「新增公告類別」，顯示新增表單=========
function announceTypeForm(annDn){
	if(document.getElementById("announceManagerListForm")){
		eipDialogPopup("announceTypeForm.do?annDn=" + encodeURIComponent(annDn), "編輯公告類別");
	}else{
		dialogShow("announceTypeForm.do?annDn=" + encodeURIComponent(annDn), "類別重新命名", "modal-sm", "", "announceTypeSave('annTypeEditForm')");
	}
}
//====新增/修改公告類別，點選「確定新增」=============
function announceTypeAdd(){
	var sort = document.getElementById("annTypeSort");
	if(sort.value.replace(/[\s　]+/g, "") == ""){
		sort.value = "0";
	}
	dojo.xhrPost({ 
		url: "announceTypeAdd.do",
		form: "annTypeEditForm",
		handleAs: "json",
		load: function(response, ioArgs) {
			if(response.success){
				if(document.getElementById("dialogModal")){
					dialogHide();
				}else{
					eipDialogClose();
				}
				announceList();
			}
			if(response.returnMsg != null && response.returnMsg != ""){
				alert(response.returnMsg);
			}
		}
	});
}
//========點選「刪除類別」=============
function announceTypeDel(annDn){
	if(annDn.indexOf("ou=login_page_bulletin,") == 0){
		alert("此為對外之公告類別，不可刪除。");
	}else if(confirm("刪除公告類別，會同時刪除其下所有公告。\n是否確定刪除？")){
		dojo.xhrPost({ 
			url: "announceTypeDel.do",
			content: {announceTypeDn: annDn},
			handleAs: "json",
			load: function(response, ioArgs) {
				if(response.success){
					if(document.getElementById("createType")){
						dijit.byId("floatingBoxParentContainer").refresh();
					}else{
						announceList();
					}
				}
				if(response.returnMsg != null && response.returnMsg != ""){
					alert(response.returnMsg);
				}
			}
		});
	}
}
//===查點閱率====
function announceLogCount(typeDn){
	var theHistory = 1;
	if(document.getElementById("history")){
		// 新版面：5、6
		theHistory = document.getElementById("history").value;
	}else{
		// 舊版面
		var his = document.getElementsByName("history");
		if(his[0].checked)
			theHistory = 0;
		else if(his[1].checked)
			theHistory = 1;
		else if(his[2].checked)
			theHistory = 2;
	}
	eipDialogPopup("announceLogCount.do?typeDn="+typeDn+"&history="+theHistory, "公告點閱率");
}
//===點閱率匯出====
function announceLogCountExport(typeDn){
	var theHistory = 1;
	if(document.getElementById("history")){
		// 新版面：5、6
		theHistory = document.getElementById("history").value;
	}else{
		// 舊版面
		var his = document.getElementsByName("history");
		if(his[0].checked)
			theHistory = 0;
		else if(his[1].checked)
			theHistory = 1;
		else if(his[2].checked)
			theHistory = 2;
	}
	window.open("announceLogCountExport.do?typeDn="+typeDn+"&history="+theHistory);
}
//========財政部專用==代辦事項開啟「公告審核」頁面=============
function announceLinkDutyFormIndex(){
	dojoAjaxHref("announceDutyManager.do");
	destroyDojoObject("divAnnounceContent");
	eipDialogClose();
}
function announceEdit(dn){
	nbgDialogPopup("announceEdit.do?dn="+encodeURIComponent(dn), "公告編輯");
}
function announceSave(dn){
	var inputTittleMgs = (document.getElementById("inputTittleMgs") == null) ? "請輸入「標題」。" : document.getElementById("inputTittleMgs").value;
	var inputContentMgs = (document.getElementById("inputContentMgs") == null) ? "請輸入「內容」。" : document.getElementById("inputContentMgs").value;
	var dateValidateMgs = (document.getElementById("dateValidateMgs") == null) ? "抱歉！公告結束日期必須比起始日期晚，請重新確認。" : document.getElementById("dateValidateMgs").value;
	
	var theForm = document.getElementById("announceItemForm");
	if(document.getElementById("wysiwygannItemCont")){ //====判斷是否有HTML編輯=====
		theForm.annItemCont.value = document.getElementById("wysiwygannItemCont").contentWindow.document.body.innerHTML;
	}
	if(theForm.annItemSbj.value == ""){
		//alert("請輸入「標題」。");
		alert(inputTittleMgs);
	}else if(theForm.annItemCont.value == ""){
		//alert("請輸入「內容」。");
		alert(inputContentMgs);
	}else if(theForm.annPublishDate.value == "" || theForm.annDeadlineDate.value == ""){
		alert("日期不能為空白。");
	}else if(theForm.annPublishTime.value == "" || theForm.annDeadlineTime.value == ""){
		alert("時間不能為空白。");
	}else{
		var publish = document.getElementById("annPublishDate").value + " " + document.getElementById("annPublishTime").value;
		var deadline = document.getElementById("annDeadlineDate").value + " " + document.getElementById("annDeadlineTime").value;
		if(publish > deadline){
			//alert("抱歉！公告結束日期必須比起始日期晚，請重新確認。");
			alert(dateValidateMgs);
		}else{
			dojo.xhrPost({ 
				url: "announceItemMdy.do",
				form: theForm,
				content: {announceDn: dn, publish: publish, history: deadline},
				load: function(response, ioArgs){
					nbgDialogClose();
					alert(response);
				}
			});
		}
	}
}
function selectText(id){
    var sel, range;
    var el = document.getElementById(id); //get element id
    if (window.getSelection && document.createRange) { //Browser compatibility
      sel = window.getSelection();
      if(sel.toString() == ''){ //no text selection
         window.setTimeout(function(){
            range = document.createRange(); //range object
            range.selectNodeContents(el); //sets Range
            sel.removeAllRanges(); //remove all ranges from selection
            sel.addRange(range);//add Range to a Selection.
        },1);
      }
    }else if (document.selection) { //older ie
        sel = document.selection.createRange();
        if(sel.text == ''){ //no text selection
            range = document.body.createTextRange();//Creates TextRange object
            range.moveToElementText(el);//sets Range
            range.select(); //make selection.
        }
    }
    document.execCommand('copy');
}
function getAnnDiv(ou) {
	return "annDiv" + ou;
}
function announceItemClick(annLink){
	//alert(annLink.style);
	//annLink.style.color = "#999";
	//annLink.style.font-weight = "normal";
	annLink.style = "color:#999;font-weight:normal";
}
//選擇版主
function announceSelectMaster(){
	eipDialogPopup('announceTargetTree.do?params=1','選擇版主');
}
//選擇會員
function announceSelectMember(){
	eipDialogPopup('announceTargetTree.do?params=2','新增會員');
}
