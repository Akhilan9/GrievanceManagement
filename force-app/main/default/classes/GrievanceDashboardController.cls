
public with sharing class GrievanceDashboardController {

    @AuraEnabled(cacheable=true)
    public static Map<String, Integer> getStatistics() {

        Map<String, Integer> stats =
            new Map<String, Integer>();

        stats.put('total', [
            SELECT COUNT()
            FROM Grievance__c
        ]);

        stats.put('open', [
            SELECT COUNT()
            FROM Grievance__c
            WHERE Status__c NOT IN
            ('Resolved', 'Rejected', 'Closed')
        ]);

        stats.put('resolved', [
            SELECT COUNT()
            FROM Grievance__c
            WHERE Status__c = 'Resolved'
        ]);

        return stats;
    }

    @AuraEnabled(cacheable=true)
    public static List<Grievance__c> getRecentGrievances() {

        return [
            SELECT Id, Name, Subject__c,
                   Status__c, Priority__c,
                   Submission_Date__c
            FROM Grievance__c
            ORDER BY CreatedDate DESC
            LIMIT 10
        ];
    }
}
