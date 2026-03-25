module.exports = {
  apps: [{
    name: 'gamescorer',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/gamescorer',
    env: {
      NODE_ENV: 'production'
    }
  }]
}

