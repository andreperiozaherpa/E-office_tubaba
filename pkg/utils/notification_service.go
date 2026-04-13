package utils

import (
	"context"
	"fmt"
	"log"

	firebase "firebase.google.com/go/v4"
	"firebase.google.com/go/v4/messaging"
	"google.golang.org/api/option"
)

type NotificationService interface {
	SendPushNotification(ctx context.Context, token string, title, body string, data map[string]string) error
}

type firebaseNotificationService struct {
	app *firebase.App
}

func NewFirebaseNotificationService(credentialsPath string) NotificationService {
	opt := option.WithCredentialsFile(credentialsPath)
	app, err := firebase.NewApp(context.Background(), nil, opt)
	if err != nil {
		log.Fatalf("error initializing firebase app: %v", err)
	}

	return &firebaseNotificationService{app: app}
}

func (s *firebaseNotificationService) SendPushNotification(ctx context.Context, token string, title, body string, data map[string]string) error {
	client, err := s.app.Messaging(ctx)
	if err != nil {
		return fmt.Errorf("error getting messaging client: %v", err)
	}

	message := &messaging.Message{
		Token: token,
		Notification: &messaging.Notification{
			Title: title,
			Body:  body,
		},
		Data: data,
	}

	_, err = client.Send(ctx, message)
	if err != nil {
		return fmt.Errorf("error sending message: %v", err)
	}

	return nil
}
