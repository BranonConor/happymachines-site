export const getDeploymentBase = (vercel = process.env.VERCEL) => (
  vercel ? '/' : '/happymachines-site/'
)
