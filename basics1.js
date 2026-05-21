// console.log("Hello, World!");
// let a= 10;
// console.log(typeof a);

// let b = "Hello";
// console.log(typeof b);

// const d = true;
// console.log(typeof d);

// const flag = true;
// if(!flag) {
//     console.log("Flag is true");
// }
// else {
//     console.log("Flag is false");
// };

// let i=0;
// while(i<10){
//      i++;
//     console.log(i);
   
// }

const arr = [1,2,3,4,5];
console.log(arr.length);
console.log(`element at zero index is :  ${arr[0]}`);
arr.push(6);
console.log(`After pushing 6 the array is now  : ${arr}`);
arr.pop();
console.log(`now  I have removed the last element using pop method and the array is now : ${arr}`);
arr.unshift(0);
console.log(`After unshifting 0 the array is now : ${arr}`);
arr.shift();
console.log(`After shifting the first element the array is now : ${arr}`);
console.log(arr.indexOf(3));
console.log(arr.includes(4));
console.log(arr.join('-'));
console.log(arr.slice(2,4));
arr.splice(2,1,10);
console.log(`After splicing 10 at index 2 the array is now : ${arr}`);
