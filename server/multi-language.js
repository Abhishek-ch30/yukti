// Each variant is an independently usable original program with the same demonstrated result.
// Keep sample output explicit so the language variants can be executed and compared.
export const multilingualExamples={};
const languages=['JavaScript','Python','Java','C++','C'];
function examples(id,expected,description,...programs){multilingualExamples[id]={expected,description,variants:programs.map((text,i)=>({language:languages[i],text})).filter(v=>v.text)}}
examples('variables','12','Add each array element to a running sum. The accumulator begins at zero.',
`function sumValues(a) {
  let total = 0;
  for (const x of a) total += x;
  return total;
}
console.log(sumValues([2, 4, 6]));`,
`def sum_values(a):
    total = 0
    for x in a:
        total += x
    return total

print(sum_values([2, 4, 6]))`,
`class Main {
    static long sumValues(int[] a) {
        long total = 0;
        for (int x : a) total += x;
        return total;
    }
    public static void main(String[] args) {
        System.out.println(sumValues(new int[]{2, 4, 6}));
    }
}`,
`#include <iostream>
#include <vector>
long long sumValues(const std::vector<int>& a) {
    long long total = 0;
    for (int x : a) total += x;
    return total;
}
int main() { std::cout << sumValues({2, 4, 6}) << '\\n'; }`,
`#include <stdio.h>
#include <stddef.h>
long long sum_values(const int *a, size_t n) {
    long long total = 0;
    for (size_t i = 0; i < n; ++i) total += a[i];
    return total;
}
int main(void) {
    int a[] = {2, 4, 6};
    printf("%lld\\n", sum_values(a, 3));
}`);
examples('arrays','11','Find a maximum in a nonempty integer array. Check the first element before scanning the rest.',
`function maxValue(a) {
  if (!a.length) return null;
  let best = a[0];
  for (let i = 1; i < a.length; i++)
    if (a[i] > best) best = a[i];
  return best;
}
console.log(maxValue([8, 3, 11, 6]));`,
`def max_value(a):
    if not a: return None
    best = a[0]
    for i in range(1,len(a)):
        if a[i] > best: best = a[i]
    return best

print(max_value([8, 3, 11, 6]))`,
`class Main {
    static int maxValue(int[] a) {
        if (a.length == 0) throw new IllegalArgumentException("empty array");
        int best = a[0];
        for (int x : a) if (x > best) best = x;
        return best;
    }
    public static void main(String[] args) {
        System.out.println(maxValue(new int[]{8, 3, 11, 6}));
    }
}`,
`#include <iostream>
#include <vector>
#include <stdexcept>
int maxValue(const std::vector<int>& a) {
    if (a.empty()) throw std::invalid_argument("empty array");
    int best = a.front();
    for (int x : a) if (x > best) best = x;
    return best;
}
int main() { std::cout << maxValue({8, 3, 11, 6}) << '\\n'; }`,
`#include <stdio.h>
#include <stddef.h>
int max_value(const int *a, size_t n, int *out) {
    if (!n || !a || !out) return 0;
    *out = a[0];
    for (size_t i = 1; i < n; ++i)
        if (a[i] > *out) *out = a[i];
    return 1;
}
int main(void) {
    int a[] = {8, 3, 11, 6}, best;
    if (max_value(a, 4, &best)) printf("%d\\n", best);
}`);
examples('binary-search','4','Find target 16 in a sorted array. Return its zero-based index or −1 if missing.',
`function binarySearch(a, target) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
console.log(binarySearch([2,5,8,12,16,23,38],16));`,
`def binary_search(a, target):
    lo, hi = 0, len(a)-1
    while lo <= hi:
        mid = lo + (hi-lo)//2
        if a[mid] == target: return mid
        if a[mid] < target: lo = mid+1
        else: hi = mid-1
    return -1

print(binary_search([2,5,8,12,16,23,38],16))`,
`class Main {
    static int binarySearch(int[] a, int target) {
        int lo=0, hi=a.length-1;
        while (lo<=hi) {
            int mid=lo+(hi-lo)/2;
            if (a[mid]==target) return mid;
            if (a[mid]<target) lo=mid+1; else hi=mid-1;
        }
        return -1;
    }
    public static void main(String[] args) {
        System.out.println(binarySearch(new int[]{2,5,8,12,16,23,38},16));
    }
}`,
`#include <iostream>
#include <vector>
int binarySearch(const std::vector<int>& a,int target) {
    int lo=0, hi=static_cast<int>(a.size())-1;
    while(lo<=hi) {
        int mid=lo+(hi-lo)/2;
        if(a[mid]==target) return mid;
        if(a[mid]<target) lo=mid+1; else hi=mid-1;
    }
    return -1;
}
int main(){std::cout<<binarySearch({2,5,8,12,16,23,38},16)<<'\\n';}`,
`#include <stdio.h>
int binary_search(const int *a,int n,int target) {
    int lo=0,hi=n-1;
    while(lo<=hi) {
        int mid=lo+(hi-lo)/2;
        if(a[mid]==target) return mid;
        if(a[mid]<target) lo=mid+1; else hi=mid-1;
    }
    return -1;
}
int main(void){int a[]={2,5,8,12,16,23,38};printf("%d\\n",binary_search(a,7,16));}`);
examples('lower-bound','2','Return the first index with value at least 5, including when equal values are repeated.',
`function lowerBound(a, target) {
  let lo=0, hi=a.length;
  while(lo<hi) {
    const mid=lo+Math.floor((hi-lo)/2);
    if(a[mid]<target) lo=mid+1;
    else hi=mid;
  }
  return lo;
}
console.log(lowerBound([1,3,5,5,9],5));`,
`def lower_bound(a,target):
    lo,hi=0,len(a)
    while lo<hi:
        mid=lo+(hi-lo)//2
        if a[mid]<target: lo=mid+1
        else: hi=mid
    return lo

print(lower_bound([1,3,5,5,9],5))`,
`class Main {
    static int lowerBound(int[] a,int target) {
        int lo=0,hi=a.length;
        while(lo<hi){int mid=lo+(hi-lo)/2;
            if(a[mid]<target)lo=mid+1;else hi=mid;}
        return lo;
    }
    public static void main(String[] args){System.out.println(lowerBound(new int[]{1,3,5,5,9},5));}
}`,
`#include <iostream>
#include <vector>
int lowerBound(const std::vector<int>& a,int target){
    int lo=0,hi=static_cast<int>(a.size());
    while(lo<hi){int mid=lo+(hi-lo)/2;
        if(a[mid]<target)lo=mid+1;else hi=mid;}
    return lo;
}
int main(){std::cout<<lowerBound({1,3,5,5,9},5)<<'\\n';}`,
`#include <stdio.h>
int lower_bound(const int *a,int n,int target){
    int lo=0,hi=n;
    while(lo<hi){int mid=lo+(hi-lo)/2;
        if(a[mid]<target)lo=mid+1;else hi=mid;}
    return lo;
}
int main(void){int a[]={1,3,5,5,9};printf("%d\\n",lower_bound(a,5,5));}`);
examples('array-prefix','3','Build an n+1 prefix table and query the half-open range [1,3). These programs demonstrate one query; reuse the built table for further O(1) queries. Inputs and ranges here are valid.',
`function rangeSum(a,l,r){
  const p=[0];
  for(const x of a)p.push(p.at(-1)+x);
  return p[r]-p[l];
}
console.log(rangeSum([3,-1,4,2],1,3));`,
`def range_sum(a,l,r):
    p=[0]
    for x in a: p.append(p[-1]+x)
    return p[r]-p[l]

print(range_sum([3,-1,4,2],1,3))`,
`class Main {
    static long rangeSum(int[] a,int l,int r){
        long[] p=new long[a.length+1];
        for(int i=0;i<a.length;i++)p[i+1]=p[i]+a[i];
        return p[r]-p[l];
    }
    public static void main(String[] args){System.out.println(rangeSum(new int[]{3,-1,4,2},1,3));}
}`,
`#include <iostream>
#include <vector>
long long rangeSum(const std::vector<int>& a,int l,int r){
    std::vector<long long> p(a.size()+1);
    for(std::size_t i=0;i<a.size();++i)p[i+1]=p[i]+a[i];
    return p[r]-p[l];
}
int main(){std::cout<<rangeSum({3,-1,4,2},1,3)<<'\\n';}`,
`#include <stdio.h>
int main(void){
    int a[]={3,-1,4,2}; long long p[5]={0};
    for(int i=0;i<4;++i)p[i+1]=p[i]+a[i];
    printf("%lld\\n",p[3]-p[1]);
}`);
examples('windows','13','Compute the maximum sum over consecutive windows of size 3. The inputs require 1 ≤ k ≤ n.',
`function maxWindow(a,k){
  if(k<1||k>a.length)throw Error('Invalid size');
  let sum=0;
  for(let i=0;i<k;i++)sum+=a[i];
  let best=sum;
  for(let i=k;i<a.length;i++){
    sum+=a[i]-a[i-k]; best=Math.max(best,sum);
  }
  return best;
}
console.log(maxWindow([3,1,6,2,5],3));`,
`def max_window(a,k):
    if not 1<=k<=len(a): raise ValueError('invalid size')
    s=0
    for i in range(k):s+=a[i]
    best=s
    for i in range(k,len(a)):
        s+=a[i]-a[i-k]
        best=max(best,s)
    return best

print(max_window([3,1,6,2,5],3))`,
`class Main {
    static long maxWindow(int[] a,int k){
        if(k<1||k>a.length)throw new IllegalArgumentException();
        long sum=0;for(int i=0;i<k;i++)sum+=a[i];long best=sum;
        for(int i=k;i<a.length;i++){sum+=(long)a[i]-a[i-k];best=Math.max(best,sum);}
        return best;
    }
    public static void main(String[] args){System.out.println(maxWindow(new int[]{3,1,6,2,5},3));}
}`,
`#include <iostream>
#include <vector>
#include <stdexcept>
#include <algorithm>
long long maxWindow(const std::vector<int>& a,int k){
    if(k<1||static_cast<std::size_t>(k)>a.size())throw std::invalid_argument("invalid size");
    long long sum=0;for(int i=0;i<k;++i)sum+=a[i];long long best=sum;
    for(std::size_t i=k;i<a.size();++i){sum+=static_cast<long long>(a[i])-a[i-k];best=std::max(best,sum);}
    return best;
}
int main(){std::cout<<maxWindow({3,1,6,2,5},3)<<'\\n';}`,
`#include <stdio.h>
long long max_window(const int *a,int n,int k) {
    /* Precondition: 1 <= k <= n, and a holds n integers. */
    long long sum=0;for(int i=0;i<k;++i)sum+=a[i];long long best=sum;
    for(int i=k;i<n;++i){sum+=(long long)a[i]-a[i-k];if(sum>best)best=sum;}
    return best;
}
int main(void){int a[]={3,1,6,2,5};printf("%lld\\n",max_window(a,5,3));}`);
examples('hashing','2','Count each value; display the frequency of 4. The C variant demonstrates a small fixed-size open-addressed hash table (up to 16 distinct keys).',
`function frequency(a){
  const counts=new Map();
  for(const x of a)counts.set(x,(counts.get(x)||0)+1);
  return counts;
}
console.log(frequency([4,2,4,7]).get(4));`,
`def frequency(a):
    counts={}
    for x in a: counts[x]=counts.get(x,0)+1
    return counts

print(frequency([4,2,4,7])[4])`,
`import java.util.*;
class Main {
    static Map<Integer,Integer> frequency(int[] a){
        Map<Integer,Integer> counts=new HashMap<>();
        for(int x:a)counts.merge(x,1,Integer::sum);
        return counts;
    }
    public static void main(String[] args){System.out.println(frequency(new int[]{4,2,4,7}).get(4));}
}`,
`#include <iostream>
#include <unordered_map>
#include <vector>
std::unordered_map<int,int> frequency(const std::vector<int>& a){
    std::unordered_map<int,int> count;
    for(int x:a)++count[x];
    return count;
}
int main(){std::cout<<frequency({4,2,4,7}).at(4)<<'\\n';}`,
`#include <stdio.h>
#define CAP 16
struct Entry {int used,key,count;};
int increment(struct Entry *table,int key){
    unsigned start=(unsigned)key%CAP;
    for(unsigned j=0;j<CAP;++j){
        struct Entry *e=&table[(start+j)%CAP];
        if(!e->used){e->used=1;e->key=key;e->count=1;return 1;}
        if(e->key==key){++e->count;return 1;}
    }
    return 0;
}
int get(const struct Entry *table,int key){
    unsigned start=(unsigned)key%CAP;
    for(unsigned j=0;j<CAP;++j){
        const struct Entry *e=&table[(start+j)%CAP];
        if(!e->used)return 0;
        if(e->key==key)return e->count;
    }
    return 0;
}
int main(void){struct Entry t[CAP]={0};int a[]={4,2,4,7};
    for(int i=0;i<4;++i)if(!increment(t,a[i]))return 1;
    printf("%d\\n",get(t,4));}`);
examples('sorting','2 3 4','Bubble sort compares adjacent entries; only swap when the left value is strictly larger.',
`function bubbleSort(a){
  for(let end=a.length-1;end>0;end--){
    let swapped=false;
    for(let j=0;j<end;j++)if(a[j]>a[j+1]){
      [a[j],a[j+1]]=[a[j+1],a[j]];swapped=true;
    }
    if(!swapped)break;
  }
  return a;
}
console.log(bubbleSort([4,2,3]).join(' '));`,
`def bubble_sort(a):
    for end in range(len(a)-1,0,-1):
        swapped=False
        for j in range(end):
            if a[j]>a[j+1]:
                a[j],a[j+1]=a[j+1],a[j]; swapped=True
        if not swapped: break
    return a

print(*bubble_sort([4,2,3]))`,
`class Main {
    static void bubbleSort(int[] a){
        for(int end=a.length-1;end>0;end--){boolean swapped=false;
            for(int j=0;j<end;j++)if(a[j]>a[j+1]){
                int t=a[j];a[j]=a[j+1];a[j+1]=t;swapped=true;}
            if(!swapped)break;}
    }
    public static void main(String[] args){int[] a={4,2,3};bubbleSort(a);System.out.println(a[0]+" "+a[1]+" "+a[2]);}
}`,
`#include <iostream>
#include <vector>
#include <utility>
void bubbleSort(std::vector<int>& a){
    for(int end=static_cast<int>(a.size())-1;end>0;--end){bool swapped=false;
        for(int j=0;j<end;++j)if(a[j]>a[j+1]){std::swap(a[j],a[j+1]);swapped=true;}
        if(!swapped)break;}
}
int main(){std::vector<int> a{4,2,3};bubbleSort(a);for(int x:a)std::cout<<x<<' ';std::cout<<'\\n';}`,
`#include <stdio.h>
void bubble_sort(int *a,int n){
    for(int end=n-1;end>0;--end){int swapped=0;
        for(int j=0;j<end;++j)if(a[j]>a[j+1]){int t=a[j];a[j]=a[j+1];a[j+1]=t;swapped=1;}
        if(!swapped)break;}
}
int main(void){int a[]={4,2,3};bubble_sort(a,3);printf("%d %d %d\\n",a[0],a[1],a[2]);}`);
examples('recursion-stack','120','Compute factorial for a small nonnegative integer. The JavaScript sample limits n to 18 to keep results in the safe-integer range; Java, C++ and C use a 64-bit range of 0–20.',
`function factorial(n){if(!Number.isInteger(n)||n<0||n>18)throw Error('Use 0–18');return n<=1?1:n*factorial(n-1);}
console.log(factorial(5));`,
`def factorial(n):
    if n<0: raise ValueError('negative')
    if n<=1:return 1
    return n*factorial(n-1)

print(factorial(5))`,
`class Main {
    static long factorial(int n){if(n<0||n>20)throw new IllegalArgumentException();return n<=1?1:n*factorial(n-1);}
    public static void main(String[] args){System.out.println(factorial(5));}
}`,
`#include <iostream>
#include <stdexcept>
long long factorial(int n){if(n<0||n>20)throw std::invalid_argument("range");return n<=1?1:n*factorial(n-1);}
int main(){std::cout<<factorial(5)<<'\\n';}`,
`#include <stdio.h>
long long factorial(int n){if(n<0||n>20)return -1;return n<=1?1:n*factorial(n-1);}
int main(void){printf("%lld\\n",factorial(5));}`);
examples('dynamic-programming','5','Count one- and two-step routes to stair 4. These small examples use a table to show the state dependency explicitly.',
`function ways(n){
  const dp=[1,1];
  for(let i=2;i<=n;i++)dp[i]=dp[i-1]+dp[i-2];
  return dp[n];
}
console.log(ways(4));`,
`def ways(n):
    dp=[1,1]
    for i in range(2,n+1):dp.append(dp[i-1]+dp[i-2])
    return dp[n]

print(ways(4))`,
`class Main {
    static long ways(int n){
        if(n<0||n>90)throw new IllegalArgumentException();
        long[] dp=new long[Math.max(2,n+1)];dp[0]=dp[1]=1;
        for(int i=2;i<=n;i++)dp[i]=dp[i-1]+dp[i-2];return dp[n];
    }
    public static void main(String[] args){System.out.println(ways(4));}
}`,
`#include <iostream>
#include <vector>
#include <stdexcept>
long long ways(int n){
    if(n<0||n>90)throw std::invalid_argument("range");
    std::vector<long long> dp(n+2);dp[0]=dp[1]=1;
    for(int i=2;i<=n;++i)dp[i]=dp[i-1]+dp[i-2];return dp[n];
}
int main(){std::cout<<ways(4)<<'\\n';}`,
`#include <stdio.h>
long long ways(int n){if(n<0||n>90)return -1;long long dp[91]={1,1};
    for(int i=2;i<=n;++i)dp[i]=dp[i-1]+dp[i-2];return dp[n];}
int main(void){printf("%lld\\n",ways(4));}`);
examples('linked-lists','7 3 8','Reverse the three nodes using constant extra reference storage. The C example uses stack-allocated nodes and does not free them.',
`function reverse(head){let prev=null;while(head){const next=head.next;head.next=prev;prev=head;head=next;}return prev;}
let head={value:8,next:{value:3,next:{value:7,next:null}}};
head=reverse(head);const output=[];for(let p=head;p;p=p.next)output.push(p.value);
console.log(output.join(' '));`,
`class Node:
    def __init__(self,value,next=None):self.value=value;self.next=next

def reverse(head):
    prev=None
    while head is not None:
        nxt=head.next;head.next=prev;prev=head;head=nxt
    return prev

head=reverse(Node(8,Node(3,Node(7))))
result=[]
while head is not None:result.append(head.value);head=head.next
print(*result)`,
`class Main {
    static class Node{int value;Node next;Node(int v,Node n){value=v;next=n;}}
    static Node reverse(Node head){Node prev=null;while(head!=null){Node next=head.next;head.next=prev;prev=head;head=next;}return prev;}
    public static void main(String[] args){Node p=reverse(new Node(8,new Node(3,new Node(7,null))));while(p!=null){System.out.print(p.value+" ");p=p.next;}System.out.println();}
}`,
`#include <iostream>
struct Node{int value;Node* next;};
Node* reverse(Node* head){Node* prev=nullptr;while(head){Node* next=head->next;head->next=prev;prev=head;head=next;}return prev;}
int main(){Node c{7,nullptr},b{3,&c},a{8,&b};for(Node* p=reverse(&a);p;p=p->next)std::cout<<p->value<<' ';std::cout<<'\\n';}`,
`#include <stdio.h>
struct Node{int value;struct Node* next;};
struct Node* reverse(struct Node* head){struct Node* prev=NULL;while(head){struct Node* next=head->next;head->next=prev;prev=head;head=next;}return prev;}
int main(void){struct Node c={7,NULL},b={3,&c},a={8,&b};for(struct Node* p=reverse(&a);p;p=p->next)printf("%d ",p->value);puts("");}`);
examples('stacks-queues','7 4','Insert 4, then 7, then remove one from a stack and a FIFO queue.',
`const stack=[], queue=[];
stack.push(4,7);queue.push(4,7);
let front=0;console.log(stack.pop()+' '+queue[front++]);`,
`from collections import deque
stack=[4,7];queue=deque([4,7]);print(stack.pop(),queue.popleft())`,
`import java.util.*;
class Main {public static void main(String[] args){Deque<Integer> stack=new ArrayDeque<>(),queue=new ArrayDeque<>();stack.addLast(4);stack.addLast(7);queue.addLast(4);queue.addLast(7);System.out.println(stack.removeLast()+" "+queue.removeFirst());}}`,
`#include <iostream>
#include <stack>
#include <queue>
int main(){std::stack<int> s;std::queue<int> q;s.push(4);s.push(7);q.push(4);q.push(7);std::cout<<s.top()<<' '<<q.front()<<'\\n';s.pop();q.pop();}`,
`#include <stdio.h>
int main(void){int stack[2],queue[2];int size=0,front=0,rear=0;stack[size++]=4;stack[size++]=7;queue[rear++]=4;queue[rear++]=7;printf("%d %d\\n",stack[--size],queue[front++]);}`);
examples('monotonic-stack','4 4 -1 -1','Find strictly next greater values for [2,1,4,3]. −1 is the no-match sentinel for this nonnegative sample.',
`function nextGreater(a){const stack=[],out=a.map(()=>-1);for(let i=0;i<a.length;i++){while(stack.length&&a[stack.at(-1)]<a[i])out[stack.pop()]=a[i];stack.push(i);}return out;}
console.log(nextGreater([2,1,4,3]).join(' '));`,
`def next_greater(a):
    stack=[];out=[-1]*len(a)
    for i,x in enumerate(a):
        while stack and a[stack[-1]]<x:out[stack.pop()]=x
        stack.append(i)
    return out

print(*next_greater([2,1,4,3]))`,
`import java.util.*;
class Main {static int[] nextGreater(int[] a){Deque<Integer> s=new ArrayDeque<>();int[] out=new int[a.length];Arrays.fill(out,-1);for(int i=0;i<a.length;i++){while(!s.isEmpty()&&a[s.peekLast()]<a[i])out[s.removeLast()]=a[i];s.addLast(i);}return out;}
public static void main(String[] args){for(int x:nextGreater(new int[]{2,1,4,3}))System.out.print(x+" ");System.out.println();}}`,
`#include <iostream>
#include <vector>
std::vector<int> nextGreater(const std::vector<int>& a){std::vector<int>s,out(a.size(),-1);for(int i=0;i<static_cast<int>(a.size());++i){while(!s.empty()&&a[s.back()]<a[i]){out[s.back()]=a[i];s.pop_back();}s.push_back(i);}return out;}
int main(){for(int x:nextGreater({2,1,4,3}))std::cout<<x<<' ';std::cout<<'\\n';}`,
`#include <stdio.h>
int main(void){int a[]={2,1,4,3},out[]={-1,-1,-1,-1},stack[4],size=0;for(int i=0;i<4;++i){while(size&&a[stack[size-1]]<a[i])out[stack[--size]]=a[i];stack[size++]=i;}for(int i=0;i<4;++i)printf("%d ",out[i]);puts("");}`);
examples('graphs','0 1 2 3','Breadth-first traversal of the four-vertex undirected graph A–B, A–C, B–D, C–D (encoded as 0–3).',
`function bfs(g,start){const seen=new Set([start]),q=[start],order=[];for(let i=0;i<q.length;i++){const u=q[i];order.push(u);for(const v of g[u])if(!seen.has(v)){seen.add(v);q.push(v);}}return order;}
console.log(bfs([[1,2],[0,3],[0,3],[1,2]],0).join(' '));`,
`from collections import deque
def bfs(g,start):
    q=deque([start]);seen={start};order=[]
    while q:
        u=q.popleft();order.append(u)
        for v in g[u]:
            if v not in seen:seen.add(v);q.append(v)
    return order
print(*bfs([[1,2],[0,3],[0,3],[1,2]],0))`,
`import java.util.*;
class Main {public static void main(String[] args){int[][] g={{1,2},{0,3},{0,3},{1,2}};boolean[] seen=new boolean[4];Queue<Integer> q=new ArrayDeque<>();seen[0]=true;q.add(0);while(!q.isEmpty()){int u=q.remove();System.out.print(u+" ");for(int v:g[u])if(!seen[v]){seen[v]=true;q.add(v);}}System.out.println();}}`,
`#include <iostream>
#include <vector>
#include <queue>
int main(){std::vector<std::vector<int>> g{{1,2},{0,3},{0,3},{1,2}};bool seen[4]={true,false,false,false};std::queue<int> q;q.push(0);while(!q.empty()){int u=q.front();q.pop();std::cout<<u<<' ';for(int v:g[u])if(!seen[v]){seen[v]=true;q.push(v);}}std::cout<<'\\n';}`,
`#include <stdio.h>
int main(void){int g[4][2]={{1,2},{0,3},{0,3},{1,2}},seen[4]={1},q[4]={0},front=0,rear=1;while(front<rear){int u=q[front++];printf("%d ",u);for(int i=0;i<2;++i){int v=g[u][i];if(!seen[v]){seen[v]=1;q[rear++]=v;}}}puts("");}`);
examples('heaps','2','Insert 2 into a min-heap and read the smallest key. The C and JavaScript variants explicitly sift up.',
`function insert(h,x){h.push(x);let i=h.length-1;while(i>0){const p=Math.floor((i-1)/2);if(h[p]<=h[i])break;[h[p],h[i]]=[h[i],h[p]];i=p;}}
const h=[3,5,8,10];insert(h,2);console.log(h[0]);`,
`import heapq
h=[3,5,8,10];heapq.heappush(h,2);print(h[0])`,
`import java.util.*;
class Main{public static void main(String[] args){PriorityQueue<Integer> h=new PriorityQueue<>(Arrays.asList(3,5,8,10));h.add(2);System.out.println(h.peek());}}`,
`#include <iostream>
#include <queue>
#include <vector>
#include <functional>
int main(){std::priority_queue<int,std::vector<int>,std::greater<int>> h;for(int x:{3,5,8,10,2})h.push(x);std::cout<<h.top()<<'\\n';}`,
`#include <stdio.h>
int main(void){int h[5]={3,5,8,10,2},i=4;while(i>0){int p=(i-1)/2;if(h[p]<=h[i])break;int t=h[p];h[p]=h[i];h[i]=t;i=p;}printf("%d\\n",h[0]);}`);
examples('graph-union','1','Union (0,1), (2,3), then (1,3). Print 1 if 0 and 3 are connected. This teaching example uses path compression and union by size.',
`const p=[0,1,2,3],size=[1,1,1,1];function find(x){if(p[x]!==x)p[x]=find(p[x]);return p[x];}function union(a,b){a=find(a);b=find(b);if(a===b)return;if(size[a]<size[b])[a,b]=[b,a];p[b]=a;size[a]+=size[b];}
union(0,1);union(2,3);union(1,3);console.log(Number(find(0)===find(3)));`,
`p=list(range(4));size=[1]*4
def find(x):
    if p[x]!=x:p[x]=find(p[x])
    return p[x]
def union(a,b):
    a,b=find(a),find(b)
    if a==b:return
    if size[a]<size[b]:a,b=b,a
    p[b]=a;size[a]+=size[b]
union(0,1);union(2,3);union(1,3);print(int(find(0)==find(3)))`,
`class Main{static int[] p={0,1,2,3},size={1,1,1,1};static int find(int x){if(p[x]!=x)p[x]=find(p[x]);return p[x];}static void union(int a,int b){a=find(a);b=find(b);if(a==b)return;if(size[a]<size[b]){int t=a;a=b;b=t;}p[b]=a;size[a]+=size[b];}public static void main(String[] args){union(0,1);union(2,3);union(1,3);System.out.println(find(0)==find(3)?1:0);}}`,
`#include <iostream>
#include <utility>
int p[]={0,1,2,3},sz[]={1,1,1,1};int find(int x){if(p[x]!=x)p[x]=find(p[x]);return p[x];}void join(int a,int b){a=find(a);b=find(b);if(a==b)return;if(sz[a]<sz[b])std::swap(a,b);p[b]=a;sz[a]+=sz[b];}
int main(){join(0,1);join(2,3);join(1,3);std::cout<<(find(0)==find(3))<<'\\n';}`,
`#include <stdio.h>
int p[]={0,1,2,3},sz[]={1,1,1,1};int find(int x){if(p[x]!=x)p[x]=find(p[x]);return p[x];}void join(int a,int b){a=find(a);b=find(b);if(a==b)return;if(sz[a]<sz[b]){int t=a;a=b;b=t;}p[b]=a;sz[a]+=sz[b];}int main(void){join(0,1);join(2,3);join(1,3);printf("%d\\n",find(0)==find(3));}`);
examples('tree-traversal','2 4 7','Inorder traversal visits the left subtree, then root, then right subtree.',
`const root={v:4,l:{v:2,l:null,r:null},r:{v:7,l:null,r:null}};const out=[];
function inorder(n){if(!n)return;inorder(n.l);out.push(n.v);inorder(n.r);}
inorder(root);console.log(out.join(' '));`,
`class Node:
    def __init__(self,v,l=None,r=None):self.v=v;self.l=l;self.r=r
def inorder(n,out):
    if n is None:return
    inorder(n.l,out);out.append(n.v);inorder(n.r,out)
a=[];inorder(Node(4,Node(2),Node(7)),a);print(*a)`,
`class Main {static class N{int v;N l,r;N(int x){v=x;}}static void inorder(N n){if(n==null)return;inorder(n.l);System.out.print(n.v+" ");inorder(n.r);}public static void main(String[] args){N root=new N(4);root.l=new N(2);root.r=new N(7);inorder(root);System.out.println();}}`,
`#include <iostream>
struct N{int v;N *l,*r;};void inorder(N* n){if(!n)return;inorder(n->l);std::cout<<n->v<<' ';inorder(n->r);}int main(){N l{2,nullptr,nullptr},r{7,nullptr,nullptr},root{4,&l,&r};inorder(&root);std::cout<<'\\n';}`,
`#include <stdio.h>
struct N{int v;struct N *l,*r;};void inorder(struct N* n){if(!n)return;inorder(n->l);printf("%d ",n->v);inorder(n->r);}int main(void){struct N l={2,NULL,NULL},r={7,NULL,NULL},root={4,&l,&r};inorder(&root);puts("");}`);
examples('bst','1','Search a BST for key 6, printing 1 when found. The example includes both left and right decisions.',
`const root={v:8,l:{v:3,l:null,r:{v:6,l:null,r:null}},r:null};function has(n,x){while(n){if(x===n.v)return true;n=x<n.v?n.l:n.r;}return false;}console.log(Number(has(root,6)));`,
`class N:
    def __init__(self,v,l=None,r=None):self.v=v;self.l=l;self.r=r
def has(n,x):
    while n is not None:
        if x==n.v:return True
        n=n.l if x<n.v else n.r
    return False
print(int(has(N(8,N(3,None,N(6))),6)))`,
`class Main{static class N{int v;N l,r;N(int v){this.v=v;}}static boolean has(N n,int x){while(n!=null){if(x==n.v)return true;n=x<n.v?n.l:n.r;}return false;}public static void main(String[] args){N r=new N(8);r.l=new N(3);r.l.r=new N(6);System.out.println(has(r,6)?1:0);}}`,
`#include <iostream>
struct N{int v;N *l,*r;};bool has(N* n,int x){while(n){if(x==n->v)return true;n=x<n->v?n->l:n->r;}return false;}int main(){N c{6,nullptr,nullptr},b{3,nullptr,&c},a{8,&b,nullptr};std::cout<<has(&a,6)<<'\\n';}`,
`#include <stdio.h>
struct N{int v;struct N *l,*r;};int has(struct N *n,int x){while(n){if(x==n->v)return 1;n=x<n->v?n->l:n->r;}return 0;}int main(void){struct N c={6,NULL,NULL},b={3,NULL,&c},a={8,&b,NULL};printf("%d\\n",has(&a,6));}`);
examples('backtracking','4','Count subsets of two distinct values using include/exclude recursion; each leaf corresponds to a choice sequence.',
`function count(i,n){if(i===n)return 1;return count(i+1,n)+count(i+1,n);}console.log(count(0,2));`,
`def count(i,n):
    if i==n:return 1
    return count(i+1,n)+count(i+1,n)
print(count(0,2))`,
`class Main {static long count(int i,int n){if(i==n)return 1;return count(i+1,n)+count(i+1,n);}public static void main(String[] args){System.out.println(count(0,2));}}`,
`#include <iostream>
long long count(int i,int n){if(i==n)return 1;return count(i+1,n)+count(i+1,n);}int main(){std::cout<<count(0,2)<<'\\n';}`,
`#include <stdio.h>
long long count(int i,int n){if(i==n)return 1;return count(i+1,n)+count(i+1,n);}int main(void){printf("%lld\\n",count(0,2));}`);
examples('advanced-dp-cost','2','Find minimum coins for amount 6 using positive denominations 1,3,4. Use an unreachable sentinel larger than any feasible number of coins.',
`function minCoins(coins,target){const dp=Array(target+1).fill(Infinity);dp[0]=0;for(let s=1;s<=target;s++)for(const c of coins)if(c<=s)dp[s]=Math.min(dp[s],dp[s-c]+1);return dp[target];}console.log(minCoins([1,3,4],6));`,
`def min_coins(coins,target):
    dp=[float('inf')]*(target+1);dp[0]=0
    for s in range(1,target+1):
        for c in coins:
            if c<=s:dp[s]=min(dp[s],dp[s-c]+1)
    return dp[target]
print(min_coins([1,3,4],6))`,
`import java.util.*;
class Main{public static void main(String[] args){int[] coins={1,3,4},dp=new int[7];Arrays.fill(dp,7);dp[0]=0;for(int s=1;s<=6;s++)for(int c:coins)if(c<=s)dp[s]=Math.min(dp[s],dp[s-c]+1);System.out.println(dp[6]);}}`,
`#include <iostream>
#include <vector>
#include <algorithm>
int main(){int coins[]={1,3,4};std::vector<int> dp(7,7);dp[0]=0;for(int s=1;s<=6;++s)for(int c:coins)if(c<=s)dp[s]=std::min(dp[s],dp[s-c]+1);std::cout<<dp[6]<<'\\n';}`,
`#include <stdio.h>
int main(void){int coins[]={1,3,4},dp[]={0,7,7,7,7,7,7};for(int s=1;s<=6;++s)for(int i=0;i<3;++i){int c=coins[i];if(c<=s&&dp[s-c]+1<dp[s])dp[s]=dp[s-c]+1;}printf("%d\\n",dp[6]);}`);
examples('shortest-path','6','Dijkstra from A (0) to D (3) on the lesson graph. These small examples use a linear minimum scan; a priority queue improves scaling on sparse graphs.',
`const g=[[[1,6],[2,2]],[[3,3]],[[1,1],[3,9]],[]];const d=[0,Infinity,Infinity,Infinity],used=new Set();for(let i=0;i<g.length;i++){let u=-1;for(let v=0;v<g.length;v++)if(!used.has(v)&&(u<0||d[v]<d[u]))u=v;if(u<0||d[u]===Infinity)break;used.add(u);for(const [v,w] of g[u])d[v]=Math.min(d[v],d[u]+w);}console.log(d[3]);`,
`g=[[(1,6),(2,2)],[(3,3)],[(1,1),(3,9)],[]]
d=[0,float('inf'),float('inf'),float('inf')];used=set()
for _ in g:
    u=min((v for v in range(len(g)) if v not in used),key=lambda v:d[v])
    if d[u]==float('inf'):break
    used.add(u)
    for v,w in g[u]:d[v]=min(d[v],d[u]+w)
print(d[3])`,
`class Main{public static void main(String[] args){int[][][] g={{{1,6},{2,2}},{{3,3}},{{1,1},{3,9}}, {}};int[] d={0,1000000,1000000,1000000};boolean[] used=new boolean[4];for(int i=0;i<4;i++){int u=-1;for(int v=0;v<4;v++)if(!used[v]&&(u<0||d[v]<d[u]))u=v;if(u<0||d[u]==1000000)break;used[u]=true;for(int[] e:g[u])d[e[0]]=Math.min(d[e[0]],d[u]+e[1]);}System.out.println(d[3]);}}`,
`#include <iostream>
#include <vector>
#include <utility>
#include <algorithm>
int main(){std::vector<std::vector<std::pair<int,int>>> g={{{1,6},{2,2}},{{3,3}},{{1,1},{3,9}}, {}};int d[]={0,1000000,1000000,1000000};bool done[4]={};for(int i=0;i<4;++i){int u=-1;for(int v=0;v<4;++v)if(!done[v]&&(u<0||d[v]<d[u]))u=v;if(u<0||d[u]==1000000)break;done[u]=true;for(auto e:g[u])d[e.first]=std::min(d[e.first],d[u]+e.second);}std::cout<<d[3]<<'\\n';}`,
`#include <stdio.h>
int main(void){int g[4][4]={{0,6,2,-1},{-1,0,-1,3},{-1,1,0,9},{-1,-1,-1,0}},d[]={0,1000000,1000000,1000000},done[4]={0};for(int i=0;i<4;++i){int u=-1;for(int v=0;v<4;++v)if(!done[v]&&(u<0||d[v]<d[u]))u=v;if(u<0||d[u]==1000000)break;done[u]=1;for(int v=0;v<4;++v)if(g[u][v]>=0&&d[u]+g[u][v]<d[v])d[v]=d[u]+g[u][v];}printf("%d\\n",d[3]);}`);
examples('dependencies','0 1 2 3','Kahn’s algorithm for edges 0→2, 1→2, 2→3. The zero-indegree queue determines a valid order.',
`const g=[[2],[2],[3],[]],d=[0,0,2,1],q=[0,1],out=[];for(let i=0;i<q.length;i++){const u=q[i];out.push(u);for(const v of g[u])if(--d[v]===0)q.push(v);}if(out.length!==g.length)throw Error('cycle');console.log(out.join(' '));`,
`from collections import deque
g=[[2],[2],[3],[]];d=[0,0,2,1];q=deque([0,1]);out=[]
while q:
    u=q.popleft();out.append(u)
    for v in g[u]:
        d[v]-=1
        if d[v]==0:q.append(v)
if len(out)!=len(g):raise ValueError('cycle')
print(*out)`,
`import java.util.*;
class Main{public static void main(String[] args){int[][] g={{2},{2},{3},{}};int[] d={0,0,2,1};Queue<Integer> q=new ArrayDeque<>();q.add(0);q.add(1);int seen=0;while(!q.isEmpty()){int u=q.remove();seen++;System.out.print(u+" ");for(int v:g[u])if(--d[v]==0)q.add(v);}if(seen!=4)throw new IllegalStateException("cycle");System.out.println();}}`,
`#include <iostream>
#include <vector>
#include <queue>
int main(){std::vector<std::vector<int>> g{{2},{2},{3},{}};int d[]={0,0,2,1},seen=0;std::queue<int> q;q.push(0);q.push(1);while(!q.empty()){int u=q.front();q.pop();++seen;std::cout<<u<<' ';for(int v:g[u])if(--d[v]==0)q.push(v);}if(seen!=4)return 1;std::cout<<'\\n';}`,
`#include <stdio.h>
int main(void){int next[]={2,2,3,-1},d[]={0,0,2,1},q[4]={0,1},head=0,tail=2;while(head<tail){int u=q[head++];printf("%d ",u);int v=next[u];if(v>=0&&--d[v]==0)q[tail++]=v;}if(tail!=4)return 1;puts("");}`);
examples('greedy-bits','8','Clear the lowest set bit of positive integer 12. The sample is in the safe domain of each language’s bit representation.',
`const x=12;console.log(x & (x-1));`,
`x=12
print(x & (x-1))`,
`class Main{public static void main(String[] args){int x=12;System.out.println(x & (x-1));}}`,
`#include <iostream>
int main(){unsigned x=12;std::cout<<(x & (x-1))<<'\\n';}`,
`#include <stdio.h>
int main(void){unsigned x=12;printf("%u\\n",x & (x-1));}`);
examples('array-kmp','0 2','Find all overlapping occurrences of the nonempty pattern ABA in ABABA. Build a prefix table and reuse it after matches.',
`function matches(t,p){const lps=Array(p.length).fill(0);for(let i=1,j=0;i<p.length;i++){while(j&&p[i]!==p[j])j=lps[j-1];if(p[i]===p[j])j++;lps[i]=j;}const out=[];for(let i=0,j=0;i<t.length;i++){while(j&&t[i]!==p[j])j=lps[j-1];if(t[i]===p[j])j++;if(j===p.length){out.push(i-j+1);j=lps[j-1];}}return out;}console.log(matches('ABABA','ABA').join(' '));`,
`def matches(t,p):
    lps=[0]*len(p);j=0
    for i in range(1,len(p)):
        while j and p[i]!=p[j]:j=lps[j-1]
        if p[i]==p[j]:j+=1
        lps[i]=j
    out=[];j=0
    for i,c in enumerate(t):
        while j and c!=p[j]:j=lps[j-1]
        if c==p[j]:j+=1
        if j==len(p):out.append(i-j+1);j=lps[j-1]
    return out
print(*matches('ABABA','ABA'))`,
`class Main{public static void main(String[] args){String p="ABA",t="ABABA";int[] lps=new int[p.length()];for(int i=1,j=0;i<p.length();i++){while(j>0&&p.charAt(i)!=p.charAt(j))j=lps[j-1];if(p.charAt(i)==p.charAt(j))j++;lps[i]=j;}for(int i=0,j=0;i<t.length();i++){while(j>0&&t.charAt(i)!=p.charAt(j))j=lps[j-1];if(t.charAt(i)==p.charAt(j))j++;if(j==p.length()){System.out.print((i-j+1)+" ");j=lps[j-1];}}System.out.println();}}`,
`#include <iostream>
#include <string>
#include <vector>
int main(){std::string p="ABA",t="ABABA";std::vector<int> lps(p.size());int m=static_cast<int>(p.size()),n=static_cast<int>(t.size());for(int i=1,j=0;i<m;++i){while(j&&p[i]!=p[j])j=lps[j-1];if(p[i]==p[j])++j;lps[i]=j;}for(int i=0,j=0;i<n;++i){while(j&&t[i]!=p[j])j=lps[j-1];if(t[i]==p[j])++j;if(j==m){std::cout<<i-j+1<<' ';j=lps[j-1];}}std::cout<<'\\n';}`,
`#include <stdio.h>
int main(void){char p[]="ABA",t[]="ABABA";int lps[3]={0};for(int i=1,j=0;i<3;++i){while(j&&p[i]!=p[j])j=lps[j-1];if(p[i]==p[j])++j;lps[i]=j;}for(int i=0,j=0;i<5;++i){while(j&&t[i]!=p[j])j=lps[j-1];if(t[i]==p[j])++j;if(j==3){printf("%d ",i-j+1);j=lps[j-1];}}puts("");}`);
examples('trees-trie','1 0','Insert car and cat; print whether "ca" exists as a prefix (1) and a complete word (0). Fixed-array examples use lower-case Latin letters.',
`const root={children:new Map(),end:false};function insert(s){let n=root;for(const c of s){if(!n.children.has(c))n.children.set(c,{children:new Map(),end:false});n=n.children.get(c);}n.end=true;}function find(s){let n=root;for(const c of s){n=n.children.get(c);if(!n)return null;}return n;}insert('car');insert('cat');const n=find('ca');console.log(Number(Boolean(n))+' '+Number(Boolean(n?.end)));`,
`class Node:
    def __init__(self):self.children={};self.end=False
root=Node()
def insert(s):
    n=root
    for c in s:
        if c not in n.children:n.children[c]=Node()
        n=n.children[c]
    n.end=True
def find(s):
    n=root
    for c in s:
        n=n.children.get(c)
        if n is None:return None
    return n
insert('car');insert('cat');n=find('ca');print(int(n is not None),int(n is not None and n.end))`,
`class Main{static class N{N[] child=new N[26];boolean end;}static N root=new N();static void insert(String s){N n=root;for(char c:s.toCharArray()){int i=c-'a';if(n.child[i]==null)n.child[i]=new N();n=n.child[i];}n.end=true;}static N find(String s){N n=root;for(char c:s.toCharArray()){n=n.child[c-'a'];if(n==null)return null;}return n;}public static void main(String[] args){insert("car");insert("cat");N n=find("ca");System.out.println((n!=null?1:0)+" "+(n!=null&&n.end?1:0));}}`,
`#include <iostream>
#include <string>
#include <memory>
struct N{std::unique_ptr<N> child[26];bool end=false;};N root;void insert(const std::string& s){N* n=&root;for(char c:s){int i=c-'a';if(!n->child[i])n->child[i]=std::unique_ptr<N>(new N);n=n->child[i].get();}n->end=true;}N* find(const std::string& s){N* n=&root;for(char c:s){n=n->child[c-'a'].get();if(!n)return nullptr;}return n;}int main(){insert("car");insert("cat");N* n=find("ca");std::cout<<(n!=nullptr)<<' '<<(n&&n->end)<<'\\n';}`,
`#include <stdio.h>
struct N{int child[26],end;};struct N nodes[10];int used=1;int insert(const char*s){int n=0;for(;*s;++s){int i=*s-'a';if(!nodes[n].child[i]){if(used==10)return 0;nodes[n].child[i]=used++;}n=nodes[n].child[i];}nodes[n].end=1;return 1;}int find(const char*s){int n=0;for(;*s;++s){n=nodes[n].child[*s-'a'];if(!n)return -1;}return n;}int main(void){if(!insert("car")||!insert("cat"))return 1;int n=find("ca");printf("%d %d\\n",n>=0,n>=0&&nodes[n].end);}`);
examples('search-quick','1 2 4 4 6','Three-way quick sort classifies smaller, equal and larger keys. Example code uses recursive calls on both sides; smaller-side recursion can reduce worst-case stack space.',
`function quick(a,lo=0,hi=a.length-1){if(lo>=hi)return;const pivot=a[lo];let l=lo,i=lo,r=hi;while(i<=r){if(a[i]<pivot){[a[l],a[i]]=[a[i],a[l]];l++;i++;}else if(a[i]>pivot){[a[i],a[r]]=[a[r],a[i]];r--;}else i++;}quick(a,lo,l-1);quick(a,r+1,hi);}
const a=[4,1,4,6,2];quick(a);console.log(a.join(' '));`,
`def quick(a,lo,hi):
    if lo>=hi:return
    pivot=a[lo];l=i=lo;r=hi
    while i<=r:
        if a[i]<pivot:a[l],a[i]=a[i],a[l];l+=1;i+=1
        elif a[i]>pivot:a[i],a[r]=a[r],a[i];r-=1
        else:i+=1
    quick(a,lo,l-1);quick(a,r+1,hi)
a=[4,1,4,6,2];quick(a,0,len(a)-1);print(*a)`,
`class Main{static void swap(int[] a,int i,int j){int t=a[i];a[i]=a[j];a[j]=t;}static void quick(int[] a,int lo,int hi){if(lo>=hi)return;int p=a[lo],l=lo,i=lo,r=hi;while(i<=r){if(a[i]<p){swap(a,l++,i++);}else if(a[i]>p){swap(a,i,r--);}else i++;}quick(a,lo,l-1);quick(a,r+1,hi);}public static void main(String[] args){int[]a={4,1,4,6,2};quick(a,0,a.length-1);for(int x:a)System.out.print(x+" ");System.out.println();}}`,
`#include <iostream>
#include <vector>
#include <utility>
void quick(std::vector<int>&a,int lo,int hi){if(lo>=hi)return;int p=a[lo],l=lo,i=lo,r=hi;while(i<=r){if(a[i]<p){std::swap(a[l],a[i]);++l;++i;}else if(a[i]>p){std::swap(a[i],a[r]);--r;}else ++i;}quick(a,lo,l-1);quick(a,r+1,hi);}int main(){std::vector<int>a{4,1,4,6,2};quick(a,0,4);for(int x:a)std::cout<<x<<' ';std::cout<<'\\n';}`,
`#include <stdio.h>
void swap(int*a,int i,int j){int t=a[i];a[i]=a[j];a[j]=t;}void quick(int*a,int lo,int hi){if(lo>=hi)return;int p=a[lo],l=lo,i=lo,r=hi;while(i<=r){if(a[i]<p){swap(a,l,i);++l;++i;}else if(a[i]>p){swap(a,i,r);--r;}else ++i;}quick(a,lo,l-1);quick(a,r+1,hi);}int main(void){int a[]={4,1,4,6,2};quick(a,0,4);for(int i=0;i<5;++i)printf("%d ",a[i]);puts("");}`);
examples('linear-deque','5 5 6','Use a monotonic deque to compute size-three window maxima. JavaScript/C use indexed storage; Python/Java/C++ use deque implementations.',
`function maxima(a,k){const q=[],out=[];let head=0;for(let i=0;i<a.length;i++){while(head<q.length&&q[head]<=i-k)head++;while(q.length>head&&a[q.at(-1)]<=a[i])q.pop();q.push(i);if(i>=k-1)out.push(a[q[head]]);}return out;}console.log(maxima([2,5,1,4,6],3).join(' '));`,
`from collections import deque
def maxima(a,k):
    q=deque();out=[]
    for i,x in enumerate(a):
        while q and q[0]<=i-k:q.popleft()
        while q and a[q[-1]]<=x:q.pop()
        q.append(i)
        if i>=k-1:out.append(a[q[0]])
    return out
print(*maxima([2,5,1,4,6],3))`,
`import java.util.*;
class Main{public static void main(String[] args){int[] a={2,5,1,4,6};int k=3;Deque<Integer> q=new ArrayDeque<>();for(int i=0;i<a.length;i++){while(!q.isEmpty()&&q.peekFirst()<=i-k)q.removeFirst();while(!q.isEmpty()&&a[q.peekLast()]<=a[i])q.removeLast();q.addLast(i);if(i>=k-1)System.out.print(a[q.peekFirst()]+" ");}System.out.println();}}`,
`#include <iostream>
#include <deque>
int main(){int a[]={2,5,1,4,6},k=3;std::deque<int> q;for(int i=0;i<5;++i){while(!q.empty()&&q.front()<=i-k)q.pop_front();while(!q.empty()&&a[q.back()]<=a[i])q.pop_back();q.push_back(i);if(i>=k-1)std::cout<<a[q.front()]<<' ';}std::cout<<'\\n';}`,
`#include <stdio.h>
int main(void){int a[]={2,5,1,4,6},k=3,q[5],head=0,tail=0;for(int i=0;i<5;++i){while(head<tail&&q[head]<=i-k)++head;while(head<tail&&a[q[tail-1]]<=a[i])--tail;q[tail++]=i;if(i>=k-1)printf("%d ",a[q[head]]);}puts("");}`);
examples('oop-basics','140','Encapsulate a balance and enforce the invariant through deposit and withdrawal. The C example uses a private-style struct API and illustrates the same invariant, without native class syntax.',
`class Account {#balance=100;deposit(x){if(x>0)this.#balance+=x;}withdraw(x){if(x>0&&x<=this.#balance)this.#balance-=x;}get balance(){return this.#balance;}}
const a=new Account();a.deposit(40);a.withdraw(200);console.log(a.balance);`,
`class Account:
    def __init__(self):self.__balance=100
    def deposit(self,x):
        if x>0:self.__balance+=x
    def withdraw(self,x):
        if 0<x<=self.__balance:self.__balance-=x
    @property
    def balance(self):return self.__balance
a=Account();a.deposit(40);a.withdraw(200);print(a.balance)`,
`class Main{static class Account{private int balance=100;void deposit(int x){if(x>0)balance+=x;}void withdraw(int x){if(x>0&&x<=balance)balance-=x;}int balance(){return balance;}}public static void main(String[]args){Account a=new Account();a.deposit(40);a.withdraw(200);System.out.println(a.balance());}}`,
`#include <iostream>
class Account{int balance_=100;public:void deposit(int x){if(x>0)balance_+=x;}void withdraw(int x){if(x>0&&x<=balance_)balance_-=x;}int balance()const{return balance_;}};
int main(){Account a;a.deposit(40);a.withdraw(200);std::cout<<a.balance()<<'\\n';}`,
`#include <stdio.h>
/* A production C API can keep this struct definition in its implementation file. */
struct Account{int balance;};void deposit(struct Account*a,int x){if(x>0)a->balance+=x;}void withdraw(struct Account*a,int x){if(x>0&&x<=a->balance)a->balance-=x;}int main(void){struct Account a={100};deposit(&a,40);withdraw(&a,200);printf("%d\\n",a.balance);}`);
examples('polymorphism','Email: Ready','Use two implementations with a common send operation. In C a function pointer demonstrates the same dispatch concept; C has no native class inheritance.',
`class Email {send(message){return 'Email: '+message;}}
class Sms {send(message){return 'SMS: '+message;}}
function notify(sender,message){return sender.send(message);}
console.log(notify(new Email(),'Ready'));`,
`class Email:
    def send(self,message):return 'Email: '+message
class Sms:
    def send(self,message):return 'SMS: '+message
def notify(sender,message):return sender.send(message)
print(notify(Email(),'Ready'))`,
`class Main{interface Sender{String send(String message);}static class Email implements Sender{public String send(String message){return "Email: "+message;}}static class Sms implements Sender{public String send(String message){return "SMS: "+message;}}static String notify(Sender s,String m){return s.send(m);}public static void main(String[] args){System.out.println(notify(new Email(),"Ready"));}}`,
`#include <iostream>
#include <string>
struct Sender{virtual std::string send(const std::string& m)const=0;virtual ~Sender()=default;};struct Email:Sender{std::string send(const std::string& m)const override{return "Email: "+m;}};struct Sms:Sender{std::string send(const std::string& m)const override{return "SMS: "+m;}};std::string notify(const Sender& s,const std::string& m){return s.send(m);}int main(){Email e;std::cout<<notify(e,"Ready")<<'\\n';}`,
`#include <stdio.h>
typedef void (*Sender)(const char*);void email(const char*m){printf("Email: %s\\n",m);}void sms(const char*m){printf("SMS: %s\\n",m);}void notify(Sender send,const char*m){send(m);}int main(void){notify(email,"Ready");}`);
