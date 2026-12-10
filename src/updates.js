export const UPDATE_TIMEOUT = 45000;
export async function findUpdate(registration, timeout = UPDATE_TIMEOUT) {
  await registration.update();
  if (registration.waiting) return registration.waiting;
  const worker = registration.installing;
  if (!worker) return null;
  return new Promise((resolve, reject) => {
    const done = (err, value) => {clearTimeout(timer);worker.removeEventListener('statechange',check);err?reject(err):resolve(value)};
    const check = () => {
      if (worker.state === 'installed') done(null, registration.waiting || worker);
      else if (worker.state === 'redundant') done(new Error('The update could not finish downloading. Your current app and data are unchanged.'));
    };
    const timer=setTimeout(()=>done(new Error('Update check timed out. Try again with a stable internet connection.')),timeout);
    worker.addEventListener('statechange',check);check();
  });
}
export function activateUpdate(worker, container, timeout = UPDATE_TIMEOUT) {
  return new Promise((resolve,reject)=>{
    const changed=()=>{clearTimeout(timer);container.removeEventListener('controllerchange',changed);resolve()};
    const timer=setTimeout(()=>{container.removeEventListener('controllerchange',changed);reject(new Error('Update activation is taking longer than expected. Close other Sabura tabs and reopen this same link.'))},timeout);
    container.addEventListener('controllerchange',changed);
    worker.postMessage({type:'ACTIVATE_UPDATE'});
  });
}
