//====點選「問卷填寫與查看」========
function orderMealIndex(){
    dojoAjaxHref("orderMealIndex.do");
}
//====顯示問卷清單========
function orderMealList(){
    if(document.getElementById("status").value == "3"){
        document.getElementById("trPublished").style.display = "";
        document.getElementById("trPublishedLimit").style.display = "";
    }else{
        document.getElementById("trPublished").style.display = "none";
        document.getElementById("trPublishedLimit").style.display = "none";
    }
    dijit.byId("divQuestionaryContent").set("href", "orderMealList.do?" + dojo.formToQuery("questionaryIndexForm"));
}
function orderMealTemplate(){
//  var q = confirm("是否引用範本問卷?");
//  if( q == true){
        orderMealTemplateList();
//  }else{
//      orderMealAddForm();
//  }
}

function orderMealTemplateList(){
    nbgDialogPopup("orderMealTemplateList.do?page=1", "引用範本");
}

function orderMealTemplateListForm(ques_dn, isMgr){
    eipDialogPopup("orderMealInputForm.do?questionaryDn="+ques_dn+"&isMgr="+isMgr+"&preview=true", "內容檢視");
}

function orderMealTemplateDel(questionaryDn){
    var q = confirm("確定要刪除範本?");
    if(q){  
        dojo.xhrPost({ 
            url: "questionTemplateDel.do",
//          handleAs: "json",
            content: {
                "questionaryDn" : questionaryDn,
            },
            load: function(response, ioArgs) {
                alert(response);
                nbgDialogClose();
                orderMealTemplateList();
            }
        });
    }
}

function orderMealTemplateCopy(){
    var questionaryDn = "";
    var radios = document.getElementsByName("templateDn");
    for(var i = 0; i < radios.length; i++){
        if( radios[i].checked){
            questionaryDn = radios[i].value;
            break;
        }
    }
    if(questionaryDn == ""){
        alert("請選擇範本");
    }else{
        dojo.xhrPost({ 
            url: "orderMealTemplateUpdate.do",
            handleAs: "json",
            content: {
                "questionaryDn" : questionaryDn,
                "isPublicType" : '3',
            },
            load: function(response, ioArgs) {
                orderMealEdit(response.dn);
                setTimeout(function(){ alert("預設期限為當日結束，如需異動請自行至基本資料修改。"); }, 200);
                nbgDialogClose();
            }
        });
    }
    
}

function orderMealAddForm(){
    if(document.getElementById("questionaryEditForm"))
        orderMealList();
    nbgDialogPopup("orderMealAddForm.do?" + dojo.formToQuery("questionaryIndexForm"), "編輯基本資料");
    dijit.byId("eipDialog").destroyDescendants();
}
//====點選「確定新增」========
function orderMealAdd(questionary_dn){
    var deadlineDate = document.getElementById("deadlineDate").value;
    var deadlineTime = document.getElementById("deadlineTime").value;
    var deadline = deadlineDate + " " + deadlineTime;

    var startDate = document.getElementById("quesStartDate").value;
    var startTime = document.getElementById("quesStartTime").value;
    var startLine = startDate + " " + startTime;

    //var theNowDate = document.getElementById("nowDate").value;
    var theStatus = document.getElementById("formStatus").value;
    
    var bPass = true;
    if(document.getElementById("formName").value == ""){
        alert("請輸入「名稱」。");
        bPass = false;  
    }else if(document.getElementById("formDesc").value == ""){
        alert("請輸入「內容」。");
        bPass = false;
    }else if(startDate.replace(/[\s　]+/g, "")=='' || startTime.replace(/[\s　]+/g, "")==''){
        alert("「起始日期或時間欄位」不得為空白。");
        bPass = false;
    }else if(deadlineDate.replace(/[\s　]+/g, "")=='' || deadlineTime.replace(/[\s　]+/g, "")==''){
        alert("「結束日期或時間欄位」不得為空白。");
        bPass = false;
    }else if(startLine > deadline){
        alert("「結束日期」必須比「起始日期」晚，請重新輸入。");
        bPass = false;
    }else if(document.getElementById("telNo").value == ""){
        alert("請輸入「聯絡電話」。");
        bPass = false;
    }else if(questionary_dn != '' && theStatus == "3"){
        if(!confirm("確定將此問卷改回為「發布中」且開放填寫？"))
            bPass = false;
    }
    if(bPass){
		formInputEncodeHTML(document.querySelector('#questionaryBasicForm'));
        deadline = startLine + ";" + deadline;
        dojo.xhrPost({ 
            url: "orderMealAdd.do",
            form: "questionaryBasicForm",
            content: {deadline: htmlEncode(deadline)},
            handleAs: "json",
            load: function(response, ioArgs) {
                if(response.returnMsg != null && response.returnMsg != ""){
                    alert(response.returnMsg);
                }
                if(response.success){
                    nbgDialogClose();
                    if(questionary_dn == ""){ //=====顯示「未發佈」清單=========
                        document.getElementById("status").selectedIndex = 0;
                        orderMealEdit(response.questionaryDn);
                    }else{
                        if(document.getElementById("pageId") && document.getElementById("pageId").value == "questionaryList"){ //=====顯示「發布中」清單========
                            document.getElementById("status").selectedIndex = 1;
                            orderMealList();
                        }else{ //=====顯示該問卷編輯頁面=========
                            orderMealEdit(response.questionaryDn);
                        }
                    }
                }
            }
        }); 
    }
}
function orderMealEdit(q_dn){
    var param = "?questionaryDn="+q_dn;
    dojoAjaxHref("orderMealEdit.do" + param, "divQuestionaryContent");
}
function orderMealCopy(questionary_dn){
    if(confirm("確定要複製？")){
        dojo.xhrPost({ 
            url: "orderMealCopy.do",
            content: {dn: questionary_dn},
            load: function(response, ioArgs) {
                alert(response);
                document.getElementById("status").selectedIndex = 0;
                orderMealList();
            }
        });
    }
}
//====修改名稱與說明========
function orderMealForm(questionary_dn){
    if(dojo.byId("divSelect2"))
        destroyDojoObject("divSelect2");
    if(dojo.byId("dojoSDate"))
        destroyDojoObject("dojoSDate");
    if(dojo.byId("dojoSTime"))
        destroyDojoObject("dojoSTime");
    if(dojo.byId("dojoEDate"))
        destroyDojoObject("dojoEDate");
    if(dojo.byId("dojoETime"))
        destroyDojoObject("dojoETime");

    nbgDialogPopup("orderMealAddForm.do?questionaryDn="+questionary_dn, "編輯基本資料");
    dijit.byId("eipDialog").destroyDescendants();
}
//====問卷歸入過期========
function orderMealHistory(questionary_dn){
    if(confirm("歸入過期之後，此問卷便只能查詢而不能再填寫，確定要歸入過期？")){
        dojo.xhrPost({ 
            url: "questionaryHistory.do",
            content: {questionaryDn: questionary_dn},
            load: function(response, ioArgs) {
                orderMealList();
                alert(response);
            }
        });
    }
}
function orderMealFieldForm(){
    var questionaryDn = document.getElementById("questionaryDn").value;
    nbgDialogPopup("orderMealFieldForm.do?questionaryDn="+encodeURIComponent(questionaryDn), "編輯菜單");
}
function orderMealFieldDel(field_dn){
    if(confirm("確定刪除此題目？")){
        dojo.xhrPost({ 
            url: "questionaryFieldDel.do",
            content: {fieldDn: field_dn},
            load: function(response, ioArgs) {
                dijit.byId("divQuestionDisplay").refresh();
            }
        });
    }
}
function orderMealFieldDelFromForm(field_dn){
    if(confirm("確定刪除此題目？")){
        dojo.xhrPost({ 
            url: "questionaryFieldDel.do",
            content: {fieldDn: field_dn},
            load: function(response, ioArgs) {
                dijit.byId("divQuestionDisplay").refresh();
                setTimeout("orderMealFieldForm('','')", 200);   
            }
        });
    }
}
//=====新增題目==========
function orderMealFieldAdd(){
    var bPass = true;
    var theQuesDn = document.getElementById("questionaryDn").value;
    var theFieldName = document.getElementById("fieldName").value;
    var theFieldPrice = document.getElementById("price").value;
    var typeNameLength = document.getElementsByName("typeName").length;
    
    var imgDiv = document.getElementById('divOptionPreview');
    var myimg = imgDiv.getElementsByTagName('img')[0];
    var mysrc = myimg == undefined ? "" : myimg.src;
    var realName = mysrc.substring(mysrc.indexOf("realName=") + 9, mysrc.indexOf("&"));
    
    theFieldName = theFieldName.replace(/\%/g, "％");

    if(theFieldName == ""){
        bPass = false;
        alert("請輸入「品項」。");
    }else if((isNaN(theFieldPrice) || theFieldPrice.replace(/[\s　]+/g, "") == "")){
        bPass = false;
        alert("「價格」請輸入數字。");
    } else if(typeNameLength == 0){
        bPass = false;
        alert("請先新增「類別」。");     
    }
    if(bPass){
        document.getElementById("buttonQuesFieldAdd").disabled = true;
        document.getElementById("buttonQuesFieldAdd").value = "新增中...";
        formInputEncodeHTML(document.querySelector('#editFieldForm'));
        dojo.xhrPost({ 
            url: "orderMealFieldAdd.do",
            form: "editFieldForm",
            content: {questionaryDn: theQuesDn, fieldName: htmlEncode(theFieldName), fieldPrice: htmlEncode(theFieldPrice), realName: realName},
            load: function(response, ioArgs) {
                dijit.byId("divQuestionDisplay").refresh();
                setTimeout("orderMealFieldForm('','')", 200);               
            }
        });
    }
}
function delOrderValue(target){
    var count = document.getElementById("quantity_"+target);
    var num = parseInt(count.value)-1;
    if(num<0){
        count.value = "0";
    }else{
        count.value = num;
    }
}
function addOrderValue(target){
    var count = document.getElementById("quantity_"+target);
    var num=parseInt(count.value)+1;
    count.value = num;
}
//=====問卷發佈======
function orderMealPublish(){
    var theForm = document.getElementById("questionaryEditForm");
    if(document.getElementById("divTargetDisplay").style.display == "none"){
        var input = document.createElement("INPUT");
        input.setAttribute("type", "hidden");
        input.setAttribute("id", "btnMemberAll");
        input.setAttribute("name", "questionaryMemberDelButton");
        input.setAttribute("value", "[all]");
        theForm.appendChild(input);
    }else{
        if(document.getElementById("btnMemberAll"))
            theForm.removeChild(document.getElementById("btnMemberAll"));
    }
    var theFieldButton = document.getElementsByName("questionaryFieldButton");
    var theMemberButton = document.getElementsByName("questionaryMemberDelButton");
    if(theFieldButton.length == 0){
        alert("尚未設定品項，無法進行發布。");
    }else if(theMemberButton.length == 0){
        alert("尚未選擇發布對象，無法進行發布。");
    }else if(confirm("「發布」之後便不能再修改內容。\n是否確定要發布？")){
        document.getElementById("btnQuestionaryPublish").value = "發布中...";
        document.getElementById("btnQuestionaryPublish").disabled = true;
        dojo.xhrPost({ 
            url: "orderMealPublish.do",
            form: "questionaryEditForm",
            handleAs: "json",
            load: function(response, ioArgs) {
                if(response.returnMsg != null && response.returnMsg != ""){
                    alert(response.returnMsg);
                }
                if(response.success){
                    document.getElementById("status").selectedIndex = 1;
                    orderMealList();
                }
            }
        });
    }
}
//====填寫問卷========
function orderMealInputForm(ques_dn, isMgr){
    if(dijit.byId("eipDialog").open)
        eipDialogClose();
    if(dijit.byId("nbgDialog").open)
        nbgDialogClose();
    var positionX = (document.body.offsetWidth - 680) / 2;
    popupForm("orderMealInputForm.do?questionaryDn="+ques_dn+"&isMgr="+isMgr, "填寫訂購單", 680, positionX, 50, 1);

}

function orderMealInputFormView(ques_dn, isMgr){
    var positionX = (document.body.offsetWidth - 680) / 2;
    popupForm("orderMealInputForm.do?questionaryDn="+ques_dn+"&isMgr="+isMgr+"&preview=true", "內容檢視", 680, positionX, 50, 1);
}

//====送出填寫結果========
function orderMealInput(dn, userId, random){
    var theFieldNames = document.getElementsByName("fieldName");
    var theFieldTypes = document.getElementsByName("fieldType");
    var theFieldRequires = document.getElementsByName("fieldRequire");
    var theFieldSorts = document.getElementsByName("fieldSort");
    var bPass = true;
    var kvStr = {};
    for(i=0; i<theFieldNames.length; i++){
        var key = "ans" + theFieldSorts[i].value;
        if(document.getElementById("divEnabled_" + theFieldNames[i].value) && document.getElementById("divEnabled_" + theFieldNames[i].value).style.display == "none") {
            kvStr[key] = "";
        } else {
            if (theFieldTypes[i].value == "") {
                var theFieldValue = document.getElementById(('quantity_' + theFieldSorts[i].value)).value
                + "~~OTHER"
                + document.getElementById(('remark_' + theFieldSorts[i].value)).value;
                kvStr[key] = theFieldValue;
            } else if (theFieldTypes[i].value == "6"){
                if(document.getElementById(theFieldNames[i].value)){
                    kvStr[key] = document.getElementById(theFieldNames[i].value).value;
                } else {
                    var theRadios = document.getElementsByName(theFieldNames[i].value);
                    var theRadioValue = "";
                    for(j=0; j<theRadios.length; j++){
                        if(theRadios[j].checked)
                            theRadioValue = theRadios[j].value;
                    }
                    kvStr[key] = theRadioValue;
                }
            }
        }
    }
    if(bPass){
        var theBtn = document.getElementById("questionaryInputFormBtn");
        theBtn.disabled = true;
        kvStr["questionaryDn"] = dn;
        var url = "orderMealInput.do";
        if(userId){
            kvStr["userId"] = userId;
            kvStr["random"] = random ? random : 0;
            url = "orderMealResultMdy.do";
        }
        dojo.xhrPost({ 
            url: url,
            content: kvStr,
            handleAs : "json",
            load: function(response, ioArgs){
                if(response.returnMsg != null && response.returnMsg != ""){
                    alert(response.returnMsg);
                }
                if(response.success){
                    closeWindow(1);
                }
                dijit.byId("divQuestionaryContent").refresh();
            }
        });
    }
}
//====問卷刪除========
function orderMealDel(questionary_dn){
    if(confirm("確定要刪除？")){
        dojo.xhrPost({
            url: "orderMealDel.do",
            content: {dn: questionary_dn},
            load: function(response, ioArgs) {
                dijit.byId("divQuestionaryContent").refresh();
            }
        });
    }
}
//====查看問卷未填寫人========
function orderMealResultNot(ques_dn){
    nbgDialogPopup("orderMealResultNot.do?questionaryDn="+ques_dn, "查看未填寫人");
}
//====查看問卷結果========
function orderMealResult(ques_dn){
    dojoAjaxHref("orderMealResult.do?questionaryDn=" + ques_dn, "divQuestionaryContent");
}
function orderMealResultDesc(ques_dn){
    dojoAjaxHref("orderMealResultDesc.do?questionaryDn=" + ques_dn, "divQuestionaryContent");
}
function orderMealResultDescSave(ques_dn, uid, name){
    var checkin = document.getElementById("checkin_"+uid).value;
    var remark = document.getElementById("remark_"+uid).value;
    dojo.xhrPost({ 
        url: "orderMealResultDescSave.do",
        content: {questionaryDn: ques_dn, userId: uid, checkin: checkin, remark: remark},
        load: function(response, ioArgs) {
            //orderMealResultDesc(ques_dn);
            alert(name + '繳錢資訊儲存成功');
        }
    }); 
}
function orderMealImGroupForm(){
    eipDialogPopup('orderMealImGroupForm.do', '選擇IM議題群組')
}
function orderMealTarget(dn, title){
    nbgDialogPopup("orderMealTarget.do?dn=" + encodeURIComponent(dn), title);
}
function orderMealImGroupAdd(){
    var theDns = orgtreeChkAll3();  //====程式位於box_orgtree.js=======
    if(theDns){
        dojo.xhrPost({
            url: "orderMealImGroupAdd.do",
            content: {groupId: theDns, questionaryDn: document.getElementById("questionaryDn").value},
            handleAs : "json",
            load: function(response, ioArgs) {
                if(response.returnMsg != null && response.returnMsg != ""){
                    alert(response.returnMsg);
                }
                if(response.success){
                    eipDialogClose();
                    if(dijit.byId("divTargetDisplay")){
                        dijit.byId("divTargetDisplay").refresh();
                    }else{
                        if(document.getElementById("questionaryEditForm")){
                            orderMealEdit(response.questionaryDn);
                        }else{
                            if(dijit.byId("nbgDialog").open)
                                dijit.byId("nbgDialog").refresh();
                        }
                    }
                }
            }
        });
    }
}
function orderMealTemplateUpdate(ques_dn, isPublicType ){
    dojo.xhrPost({ 
        url: "orderMealTemplateUpdate.do",
        handleAs: "json",
        content: {
            "questionaryDn" : ques_dn,
            "isPublicType" : isPublicType,
        },
        load: function(response, ioArgs) {
            alert(response.message);
        }
    });
}
//====選擇使用者資訊===========
function orderMealAttrForm(){
    eipDialogPopup("orderMealAttrForm.do", "欲蒐集的填寫人資料");
}
//====新增使用者資訊===========
function orderMealAttrAdd(){
    dojo.xhrPost({ 
        url: "questionaryAttrAdd.do",
        form: "questionaryAttrCbForm",
        content: {questionaryDn: document.getElementById("questionaryDn").value},
        load: function(response, ioArgs) {
            orderMealEdit(response);
            eipDialogClose();
        }
    });
}
//=====刪除使用者資訊==========
function orderMealAttrDel(field_dn){
    if(confirm("確定刪除此人員資料？")){
        dojo.xhrPost({ 
            url: "questionaryAttrDel.do",
            content: {fieldDn: field_dn},
            load: function(response, ioArgs) {
                if (dijit.byId("divAttributeDisplay") != null) {
                    dijit.byId("divAttributeDisplay").refresh();
                } else {
                    orderMealEdit(response);
                }
            }
        });
    }
}
//=====菜單上傳==========
function orderMealImportForm(quota){
    var dn = document.getElementById("questionaryDn").value;
    var shtml = "<p><a href='orderMealBankExport.do' target='_blank'>====&gt;&nbsp;格式範例菜單下載&nbsp;&lt;====</a></p>";
    eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&otherParam="+encodeURIComponent(dn)
    +"&shtml="+encodeURIComponent(shtml)+"&jscript=orderMealBankImport('"+quota+"')", "匯入菜單");
}
function orderMealBankImport(quota){
    var fileName = document.getElementById("filename");
    
    if(fileName.value == ""){
        alert("請選擇檔案上傳。");
    }else{
        var lastIndex = fileName.value.lastIndexOf(".");
        var fileType = fileName.value.substring(lastIndex+1).toLowerCase();
        if(fileType == 'csv'){
            var dn = document.getElementById("param").value;
            document.getElementById("showZone").innerHTML = "<img src='images/bar.gif'>";
            document.getElementById("uploadBtn").value = "匯入中...";
            document.getElementById("uploadBtn").disabled = true;
            dojo.io.iframe.send({
                form: "uploadForm",
                url: "orderMealBankImport.do?uploadQuota="+quota+"&questionaryDn="+encodeURIComponent(dn),
                handleAs: "html", //response type from the server
                load: function(response, ioArgs) {
                    dijit.byId("divQuestionDisplay").refresh();
                    setTimeout("orderMealFieldForm('','')", 200);
                }
            });
        }else{
            alert("上傳檔案格式不符！\n請重新確認....");
        }
    }
}
// 新增類別
function orderMealTypeForm(){
    var questionaryDn = document.getElementById("questionaryDn").value;
    eipDialogPopup("orderMealTypeForm.do?questionaryDn=" + questionaryDn, "新增類別");
}
// 類別名稱輸入框
function addOrderMealType(){
    var table = document.getElementById("tData");
    var tableRowLength = table.rows.length;
    var tr = table.insertRow(tableRowLength);
    Td = tr.insertCell(0);
    Td.className = "calData";
    Td.innerHTML = "<input type='hidden' class='cs1' name='typeId' value='' >";
    Td.innerHTML += "<input type='text' class='cs1' name='typeName' required >";
    Td = tr.insertCell(1);
    Td.className = "calData";
    Td.innerHTML = "<input type='button' class='cs1' value='刪除' onclick='delOrderMealType(this, \"\" )' >";
}
// 刪除類別名稱輸入框
function delOrderMealType(e, id){
    if(id != null && id.length != 0){
        if(confirm("確定要刪除此類別?")){
            dojo.xhrPost({ 
                url: "orderMealTypeDel.do",
                content :{
                    id : id
                },
                handleAs : "json",
                load: function(response, ioArgs) {
                    if (response.success) {
                        var table = document.getElementById("tData");
                        table.deleteRow(e.parentNode.parentNode.rowIndex);
                    } else {
                        alert(response.msg);
                    }
                }
            });
        }
    } else {
        var table = document.getElementById("tData");
        table.deleteRow(e.parentNode.parentNode.rowIndex);
    }

}
//
function orderMealTypeUpdate(){
    var questionaryDn = document.getElementById("questionaryDn").value;
    formInputEncodeHTML(document.querySelector('#orderMealTypeForm'));
    dojo.xhrPost({ 
        url: "orderMealTypeUpdate.do",
        form: "orderMealTypeForm",
        content :{
            questionaryDn : questionaryDn
        },
        handleAs : "json",
        load: function(response, ioArgs) {
            if (response.success) {
                alert("儲存成功");
                dijit.byId("divQuestionDisplay").refresh();
                eipDialogClose();
            } else {
                alert("儲存失敗，請聯絡管理員");
            }
        }
    });
}
// 
function changeOrderMeal(v){
    $(".omch").hide();
    $(".omc" + v ).show();
}