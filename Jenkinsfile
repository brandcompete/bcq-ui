// Build and push to artifactory.
// Deploy on server

pipeline {
    agent any

    triggers {
        pollSCM('H/10 * * * *')
    }

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    environment {
        DEPLOY_HOST        = 'bcjenkins@10.52.6.2'
        DEPLOY_PORT        = '33173'
        DEPLOY_DIR         = '/srv/brandcompete.com/bcq-ui'
        IMAGE_NAME         = 'brandcompetecom/bcq-ui'
        DOCKERHUB_CREDS_ID = 'dockerhub-credentials'
    }

    stages {
        stage('Checkout main') {
            steps {
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: '*/main']],
                    userRemoteConfigs: scm.userRemoteConfigs
                ])
                script {
                    env.GIT_HASH = sh(returnStdout: true, script: 'git rev-parse --short HEAD').trim()
                    echo "Building commit ${env.GIT_HASH}"
                }
            }
        }

        stage('Check Registry') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: env.DOCKERHUB_CREDS_ID,
                    usernameVariable: 'DOCKERHUB_USER',
                    passwordVariable: 'DOCKERHUB_PASS'
                )]) {
                    sh 'echo "$DOCKERHUB_PASS" | docker login -u "$DOCKERHUB_USER" --password-stdin'
                }
                script {
                    // compare latest build hash, if it exists, skip build
                    def rc = sh(returnStatus: true,
                                script: 'docker manifest inspect ${IMAGE_NAME}:${GIT_HASH} > /dev/null')
                    env.IMAGE_EXISTS = (rc == 0) ? 'true' : 'false'
                    echo (env.IMAGE_EXISTS == 'true'
                        ? "${env.IMAGE_NAME}:${env.GIT_HASH} already exists - skipping build and push"
                        : "${env.IMAGE_NAME}:${env.GIT_HASH} not found - building")
                }
            }
        }

        stage('Build Image') {
            when { expression { env.IMAGE_EXISTS == 'false' } }
            steps {
                sh '''
                    docker build \
                        -t ${IMAGE_NAME}:${GIT_HASH} \
                        -t ${IMAGE_NAME}:edge \
                        .
                '''
            }
        }

        stage('Push Image') {
            when { expression { env.IMAGE_EXISTS == 'false' } }
            steps {
                sh '''
                    docker push ${IMAGE_NAME}:${GIT_HASH}
                    docker push ${IMAGE_NAME}:edge
                '''
            }
        }

        stage('Deployment') {
            when { expression { env.IMAGE_EXISTS == 'false' } }
            steps {
                sshagent(credentials: ['deploy-dev-host-key']) {
                    sh '''
                        ssh -p $DEPLOY_PORT -o StrictHostKeyChecking=yes $DEPLOY_HOST \
                        "cd $DEPLOY_DIR && docker compose pull && docker compose up -d"
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker logout || true'
            sh 'docker rmi ${IMAGE_NAME}:${GIT_HASH} ${IMAGE_NAME}:edge || true'
        }
        success {
            echo "pipeline run successful"
        }
    }
}