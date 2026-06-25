let base_url = `https://jsonplaceholder.typicode.com`; 
let post_url = `${base_url}/posts` ; 




const spinner = document.getElementById('spinner'); 

const titleControl= document.getElementById('title');
const bodyControl= document.getElementById('body');
const userIdControl= document.getElementById('userId');
const addPost= document.getElementById('addPost');
const updatePost= document.getElementById('updatePost');
const postForm= document.getElementById('postForm');
const postContainer= document.getElementById('postContainer');

function snackbar(msg,icon){ 
    swal.fire({ 
        title:msg, 
        icon:icon, 
        timer:3000
    });       
}



let postArr=[] ; 



function makeApiCall(methodName, body=null, Api_url, successCb,errorCb){
   body = body ?JSON.stringify(body): null;
      spinner.classList.remove('d-none');
    let xhr= new XMLHttpRequest(); 
        xhr.open(methodName , Api_url); 

        xhr.send(body); 
        
        xhr.onload = function(){ 
            
            let res = JSON.parse(xhr.response) ; 

           if(methodName === 'GET'){ 
                successCb(res);
                $(function () {
  $('[data-toggle="tooltip"]').tooltip()
})
            }else if(methodName ==='POST'){ 
                let obj = {...JSON.parse(body), id:res.id}   
                successCb(obj);
            }else if(methodName ==='PATCH' || methodName ==='PUT'){ 
                successCb(JSON.parse(body));
            }else{ 
                successCb();
            }
              spinner.classList.add('d-none');
            } 
    
                
        xhr.onerror = function(){ 
            spinner.classList.add('d-none');
            errorCb(xhr);
        }
}


function createCard(arr){ 
    let res = '';
    arr.forEach(ele=>{ 
           res +=`<div class="col-md-6 mb-4" id=${ele.id}>
                        <div class="card postCard">
                            <div class="card-header" data-toggle="tooltip" data-placement="top" title="${ele.title}">
                                <h3>${ele.title}</h3>
                            </div>
                            <div class="card-body">
                                  <p>${ele.body}</p>
                            </div>
                            <div class="card-footer d-flex justify-content-between align-items-center">
                                <button onclick="onEdit(${ele.id})" class="btn btn-inline-block btn-outline-primary">Edit</button>
                                <button onclick="onRemove(${ele.id})" class="btn btn-inline-block btn-outline-danger">Delete</button>
                            </div>
                        </div>
                    </div>`

    }) 
    postContainer.innerHTML= res;

}

makeApiCall("GET",null,post_url,createCard,snackbar);





function createSinglePost(newObj){
let div = document.createElement('div');
    div.id = newObj.id; 
    div.className= `col-md-6 mb-4`; 
    div.innerHTML= `<div class="card">
                        <div class="card-header">
                            <h3>${newObj.title}</h3>
                        </div>
                        <div class="card-body">
                            <p>${newObj.body}</p>
                        </div>
                        <div class="card-footer d-flex justify-content-between align-items-center">
                            <button onclick="onEdit(${newObj.id})" class="btn btn-inline-block btn-outline-primary">Edit</button>
                            <button onclick="onRemove(${newObj.id})" class="btn btn-inline-block btn-outline-danger">Delete</button>
                        </div>
                    </div>`
    postContainer.prepend(div);

}


function onSubmit(eve){ 
    eve.preventDefault(); 
    
   let newObj= { 
        title:titleControl.value , 
        body:bodyControl.value , 
        userId:userIdControl.value
    } 
  
       
   makeApiCall("POST", newObj, post_url, createSinglePost, snackbar)

   postForm.reset();
 
   snackbar('Post added Successfully', 'success');
}


function removeCallback(){ 
    let remove = localStorage.getItem('removeId');
        document.getElementById(remove).remove() ;
}



function onRemove(id){ 
    let removeId= id ; 
   localStorage.setItem('removeId', removeId);
    let removeUrl = `${base_url}/posts/${removeId}`; 
  Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to restore or revert the data!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            
            makeApiCall('DELETE', null, removeUrl, removeCallback, snackbar)
            snackbar(`The post with ${removeId} deleted successfully!! `, 'success')
        }
    }); 
}

function editPost(editObj){ 
    titleControl.value= editObj.title;
    bodyControl.value= editObj.body;
    userIdControl.value= editObj.userId;
    
    addPost.classList.add('d-none');
    updatePost.classList.remove('d-none');

}


function onEdit(id){ 
     let editId= id; 
     localStorage.setItem('EditId', editId);
    let editUrl =`${post_url}/${editId}`;
     makeApiCall('GET',null,editUrl,editPost,snackbar); 
    window.scrollTo({top:0,behavior:'smooth'})
}


function updatedPost(updateObj){
      let updateId = localStorage.getItem('EditId');
        
      let col= document.getElementById(updateId); 
          col.querySelector('.card-header h3').innerText =updateObj.title; 
          col.querySelector('.card-body p').innerText =updateObj.body; 
   
          addPost.classList.remove('d-none');
          updatePost.classList.add('d-none');
          postForm.reset();
}



function onUpdate(){ 

    let updateId= localStorage.getItem('EditId');
    let updateUrl = `${post_url}/${updateId}`;

    let updateObj ={ 
         title:titleControl.value , 
         body:bodyControl.value , 
         userId:userIdControl.value , 
        }

    makeApiCall('PATCH',updateObj, updateUrl,updatedPost,snackbar);
    let col = document.getElementById(updateId)
    col.scrollIntoView({behavior:'smooth', block:'center'})
        col.style.border = '2px solid green';
        postCard.classList.add('highlight');
        setTimeout(() => {
            postCard.classList.remove('highlight');
            postCard.style.border ='';
        },4000);
    
    snackbar('Post updated successfully...', 'success'); 
}



function keyHandler(e){ 
    //    console.log(e.key);
               
    if(e.key === "Enter"){ 
        e.preventDefault();
        onUpdate();
    }
}

postForm.addEventListener('submit', onSubmit);
updatePost.addEventListener('click',onUpdate);

postForm.addEventListener('keydown',keyHandler)